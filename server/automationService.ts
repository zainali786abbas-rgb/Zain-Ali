import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { XMLParser } from 'fast-xml-parser';
import type { NewsCategory, NewsItem } from '../src/types/index.ts';
import {
  createDatabaseBackup,
  getBackupPolicySettings,
  getPublicSiteConfig,
  pruneOldDatabaseBackups,
} from './adminService.ts';
import { runScheduledAlertCheck } from './alertService.ts';
import { fetchCurrencyRates, fetchMarketsData } from './dataProviders.ts';
import { recordProviderCall, recordSystemError } from './telemetryService.ts';

export type VerificationStatus =
  | 'VERIFIED'
  | 'OFFICIAL SOURCE'
  | 'DEVELOPING'
  | 'UNCONFIRMED'
  | 'DISPUTED'
  | 'CORRECTED'
  | 'RETRACTED';

export type PublishState = 'published' | 'held_for_review' | 'rejected' | 'retracted';

export type SourceApprovalStatus = 'approved' | 'pending_review' | 'rejected';

export interface AutomationSourceRecord {
  id: string;
  name: string;
  url: string;
  domain: string;
  type: 'rss' | 'atom' | 'usgs_geojson' | 'hn_api';
  defaultCategory: NewsCategory;
  defaultCountry: string;
  defaultRegion: string;
  isOfficialAgency: boolean;
  approvalStatus: SourceApprovalStatus;
  enabled: boolean;
  reliabilityTier: 'tier1_official' | 'tier1_newsroom' | 'community_discovered';
  discoveredFrom?: string;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  consecutiveFailures: number;
  itemsCollected: number;
  createdAt: string;
}

export interface SupportingSourceRef {
  sourceId: string;
  sourceName: string;
  domain: string;
  url: string;
  collectedAt: string;
}

export interface CorrectionHistoryEntry {
  id: string;
  editedBy: string;
  previousStatus: VerificationStatus;
  newStatus: VerificationStatus;
  note: string;
  editedAt: string;
}

export interface ArchivedNewsRecord {
  id: string;
  headline: string;
  summary: string;
  category: NewsCategory;
  country: string;
  region: string;
  sourceId: string;
  sourceName: string;
  sourceDomain: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  eventDate: string; // YYYY-MM-DD
  collectedAt: string;
  verifiedAt: string | null;
  verificationStatus: VerificationStatus;
  publishState: PublishState;
  isBreaking: boolean;
  supportingSources: SupportingSourceRef[];
  anomalyFlags: string[];
  correctionHistory: CorrectionHistoryEntry[];
  reviewNote?: string;
}

export interface MarketArchivePointRecord {
  id: string;
  assetKey: string;
  assetLabel: string;
  category: string;
  unit: string;
  currency: string;
  value: number;
  previousValue: number | null;
  changePct: number | null;
  sourceName: string;
  timestamp: string;
  date: string; // YYYY-MM-DD
  anomalyFlag?: string;
}

export interface CategoryPublishPolicy {
  category: NewsCategory;
  autoPublish: boolean;
  minVerification: 'OFFICIAL SOURCE' | 'VERIFIED' | 'DEVELOPING';
  requireHumanReviewForUnconfirmed: boolean;
}

export interface AutomationJobRecord {
  id: string;
  name: string;
  description: string;
  intervalMinutes: number;
  enabled: boolean;
  status: 'idle' | 'running' | 'paused' | 'error';
  lastRunAt: string | null;
  lastSuccessAt: string | null;
  nextRunAt: string | null;
  lastDurationMs: number | null;
  lastSummary: string | null;
  lastError: string | null;
  runCount: number;
  consecutiveFailures: number;
}

export interface AutomationJobLog {
  id: string;
  jobId: string;
  jobName: string;
  trigger: 'scheduler' | 'manual' | 'bootstrap';
  ok: boolean;
  durationMs: number;
  summary: string;
  timestamp: string;
}

export interface PlatformAnomalyRecord {
  id: string;
  type:
    | 'source_failure'
    | 'stale_feed'
    | 'market_spike'
    | 'invalid_price'
    | 'missing_timestamp'
    | 'unconfirmed_claim'
    | 'coverage_gap';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  details: string;
  targetId?: string;
  status: 'open' | 'acknowledged' | 'resolved';
  detectedAt: string;
  resolvedAt?: string;
}

export interface PlatformSuggestionRecord {
  id: string;
  category: 'source_discovery' | 'coverage_gap' | 'integration_hint' | 'backup_health';
  title: string;
  rationale: string;
  suggestedAction: string;
  status: 'pending' | 'accepted' | 'dismissed';
  createdAt: string;
}

export interface DailyBriefingDesk {
  deskId: string;
  deskTitle: string;
  categories: string[];
  summaryBullets: string[];
  highlights: Array<{
    id?: string;
    title: string;
    sourceName: string;
    url?: string;
    verificationStatus?: VerificationStatus;
    publishedAt?: string;
    metricValue?: string;
  }>;
}

export interface DailyBriefingDocument {
  id: string;
  date: string; // YYYY-MM-DD
  generatedAt: string;
  aiEnhanced: boolean;
  executiveSummary: string;
  totalVerifiedStories: number;
  totalMarketAssets: number;
  desks: DailyBriefingDesk[];
}

interface IntelligenceArchiveFile {
  version: number;
  sources: AutomationSourceRecord[];
  newsArchive: ArchivedNewsRecord[];
  marketHistoryArchive: MarketArchivePointRecord[];
  dailyBriefings: DailyBriefingDocument[];
  publishPolicies: CategoryPublishPolicy[];
  jobs: AutomationJobRecord[];
  jobLogs: AutomationJobLog[];
  anomalies: PlatformAnomalyRecord[];
  suggestions: PlatformSuggestionRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const ARCHIVE_PATH = path.resolve(DATA_DIR, 'intelligence-archive.json');
const MAX_NEWS_ARCHIVE = 1500;
const MAX_MARKET_ARCHIVE = 3000;
const MAX_JOB_LOGS = 250;
const MAX_ANOMALIES = 200;
const MAX_SUGGESTIONS = 100;
const MAX_BRIEFINGS = 45;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

const DEFAULT_CATEGORIES_FOR_POLICY: NewsCategory[] = [
  'Breaking',
  'World',
  'Pakistan',
  'International Politics',
  'Business',
  'Financial',
  'Economy',
  'Technology',
  'AI',
  'Science',
  'Health & Lifestyle',
  'Education',
  'Entertainment',
  'Sports',
  'Cricket',
  'Environment',
  'Agriculture',
  'Energy',
  'Travel & Tourism',
  'Accident & Emergency',
];

const HIGH_SENSITIVITY_CATEGORIES = new Set<NewsCategory>([
  'Breaking',
  'Accident & Emergency',
  'International Politics',
  'Financial',
]);

function buildDefaultPolicies(): CategoryPublishPolicy[] {
  return DEFAULT_CATEGORIES_FOR_POLICY.map((cat) => ({
    category: cat,
    autoPublish: true,
    minVerification: HIGH_SENSITIVITY_CATEGORIES.has(cat) ? 'DEVELOPING' : 'DEVELOPING',
    requireHumanReviewForUnconfirmed: true,
  }));
}

function buildInitialSources(): AutomationSourceRecord[] {
  const now = new Date().toISOString();
  const base: Array<Omit<AutomationSourceRecord, 'lastCheckedAt' | 'lastSuccessAt' | 'lastError' | 'consecutiveFailures' | 'itemsCollected' | 'createdAt'>> = [
    {
      id: 'src-bbc-world',
      name: 'BBC World News',
      url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'World',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-aljazeera-world',
      name: 'Al Jazeera English',
      url: 'https://www.aljazeera.com/xml/rss/all.xml',
      domain: 'aljazeera.com',
      type: 'rss',
      defaultCategory: 'World',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-guardian-world',
      name: 'The Guardian World',
      url: 'https://www.theguardian.com/world/rss',
      domain: 'theguardian.com',
      type: 'rss',
      defaultCategory: 'World',
      defaultCountry: 'International',
      defaultRegion: 'Europe',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-politics',
      name: 'BBC Politics',
      url: 'https://feeds.bbci.co.uk/news/politics/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'International Politics',
      defaultCountry: 'United Kingdom',
      defaultRegion: 'Europe',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-business',
      name: 'BBC Business',
      url: 'https://feeds.bbci.co.uk/news/business/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Business',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-tech',
      name: 'BBC Technology',
      url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Technology',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-science',
      name: 'BBC Science & Environment',
      url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Science',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-education',
      name: 'BBC Education',
      url: 'https://feeds.bbci.co.uk/news/education/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Education',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-health',
      name: 'BBC Health',
      url: 'https://feeds.bbci.co.uk/news/health/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Health & Lifestyle',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-entertainment',
      name: 'BBC Entertainment & Arts',
      url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Entertainment',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-bbc-cricket',
      name: 'BBC Sport Cricket',
      url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml',
      domain: 'bbc.co.uk',
      type: 'rss',
      defaultCategory: 'Cricket',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-espncricinfo',
      name: 'ESPNcricinfo',
      url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml',
      domain: 'espncricinfo.com',
      type: 'rss',
      defaultCategory: 'Cricket',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-dawn-pakistan',
      name: 'Dawn Pakistan',
      url: 'https://www.dawn.com/feeds/home',
      domain: 'dawn.com',
      type: 'rss',
      defaultCategory: 'Pakistan',
      defaultCountry: 'Pakistan',
      defaultRegion: 'Pakistan',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
    {
      id: 'src-usgs-earthquakes',
      name: 'USGS Earthquake Hazards Program',
      url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson',
      domain: 'usgs.gov',
      type: 'usgs_geojson',
      defaultCategory: 'Accident & Emergency',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: true,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_official',
    },
    {
      id: 'src-gdacs-alerts',
      name: 'GDACS UN Disaster Alerts',
      url: 'https://www.gdacs.org/xml/rss.xml',
      domain: 'gdacs.org',
      type: 'rss',
      defaultCategory: 'Accident & Emergency',
      defaultCountry: 'International',
      defaultRegion: 'Worldwide',
      isOfficialAgency: true,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_official',
    },
    {
      id: 'src-hn-frontpage',
      name: 'Hacker News Technical Front Page',
      url: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=10',
      domain: 'hn.algolia.com',
      type: 'hn_api',
      defaultCategory: 'Technology',
      defaultCountry: 'International',
      defaultRegion: 'North America',
      isOfficialAgency: false,
      approvalStatus: 'approved',
      enabled: true,
      reliabilityTier: 'tier1_newsroom',
    },
  ];

  return base.map((item) => ({
    ...item,
    lastCheckedAt: null,
    lastSuccessAt: null,
    lastError: null,
    consecutiveFailures: 0,
    itemsCollected: 0,
    createdAt: now,
  }));
}

function buildInitialJobs(): AutomationJobRecord[] {
  return [
    {
      id: 'job_news_collector',
      name: 'Verified News Collector & Corroboration Engine',
      description:
        'Polls approved RSS/official agencies, checks multi-domain corroboration, validates timestamps, and applies auto-publish policy.',
      intervalMinutes: 20,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 2 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
    {
      id: 'job_market_archiver',
      name: 'Historical Market & Currency Price Archiver',
      description:
        'Archives verified Gold, Silver, Crude Oil, FX, PSX, Global Indices, Crypto, PSO Fuel & AMIS Produce prices with swing anomaly checks.',
      intervalMinutes: 30,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 3 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
    {
      id: 'job_freshness_anomaly_audit',
      name: 'Source Health, Freshness & Coverage Audit',
      description:
        'Detects stale or broken RSS/API feeds, flags unconfirmed or timestamp-missing reports, and generates category/coverage suggestions.',
      intervalMinutes: 30,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
    {
      id: 'job_daily_briefing',
      name: 'Daily 7-Desk Intelligence Briefing Builder',
      description:
        'Compiles structured daily briefings for World, Local/Pakistan, Technology/AI, Business, Markets, Science/Education & Hazards strictly from archived records.',
      intervalMinutes: 360,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 4 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
    {
      id: 'job_auto_backup',
      name: 'Automated Integrity Backup & Retention',
      description:
        'Creates SHA-256 verified (and optionally AES-256-GCM encrypted) database + archive snapshots and prunes expired backups.',
      intervalMinutes: 1440,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 60 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
    {
      id: 'job_price_alert_monitor',
      name: 'Market Price Alert Rule Evaluator',
      description: 'Evaluates active user/admin market price alert rules against verified live quotes.',
      intervalMinutes: 5,
      enabled: true,
      status: 'idle',
      lastRunAt: null,
      lastSuccessAt: null,
      nextRunAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      lastDurationMs: null,
      lastSummary: null,
      lastError: null,
      runCount: 0,
      consecutiveFailures: 0,
    },
  ];
}

let archiveCache: IntelligenceArchiveFile | null = null;
let schedulerTimer: ReturnType<typeof setInterval> | null = null;
const runningJobs = new Set<string>();
let hooksRegistered = false;

function ensureArchive(): IntelligenceArchiveFile {
  if (archiveCache) return archiveCache;
  if (!ARCHIVE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid intelligence archive path');
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ARCHIVE_PATH)) {
    archiveCache = {
      version: 1,
      sources: buildInitialSources(),
      newsArchive: [],
      marketHistoryArchive: [],
      dailyBriefings: [],
      publishPolicies: buildDefaultPolicies(),
      jobs: buildInitialJobs(),
      jobLogs: [],
      anomalies: [],
      suggestions: [],
    };
    saveArchive(archiveCache);
    return archiveCache;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(ARCHIVE_PATH, 'utf8')) as Partial<IntelligenceArchiveFile>;
    const defaultJobs = buildInitialJobs();
    const loadedJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
    const mergedJobs = defaultJobs.map((dj) => {
      const existing = loadedJobs.find((j) => j.id === dj.id);
      if (!existing) return dj;
      return {
        ...dj,
        ...existing,
        // Never leave stale 'running' state across server restarts
        status: existing.status === 'running' ? ('idle' as const) : existing.status,
      };
    });

    const defaultSources = buildInitialSources();
    const loadedSources = Array.isArray(parsed.sources) ? parsed.sources : [];
    const knownSourceIds = new Set(loadedSources.map((s) => s.id));
    const mergedSources = [...loadedSources, ...defaultSources.filter((s) => !knownSourceIds.has(s.id))];

    const defaultPolicies = buildDefaultPolicies();
    const loadedPolicies = Array.isArray(parsed.publishPolicies) ? parsed.publishPolicies : [];
    const mergedPolicies = defaultPolicies.map(
      (dp) => loadedPolicies.find((lp) => lp.category === dp.category) ?? dp,
    );

    archiveCache = {
      version: 1,
      sources: mergedSources,
      newsArchive: Array.isArray(parsed.newsArchive) ? parsed.newsArchive : [],
      marketHistoryArchive: Array.isArray(parsed.marketHistoryArchive) ? parsed.marketHistoryArchive : [],
      dailyBriefings: Array.isArray(parsed.dailyBriefings) ? parsed.dailyBriefings : [],
      publishPolicies: mergedPolicies,
      jobs: mergedJobs,
      jobLogs: Array.isArray(parsed.jobLogs) ? parsed.jobLogs : [],
      anomalies: Array.isArray(parsed.anomalies) ? parsed.anomalies : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    };
    return archiveCache;
  } catch {
    archiveCache = {
      version: 1,
      sources: buildInitialSources(),
      newsArchive: [],
      marketHistoryArchive: [],
      dailyBriefings: [],
      publishPolicies: buildDefaultPolicies(),
      jobs: buildInitialJobs(),
      jobLogs: [],
      anomalies: [],
      suggestions: [],
    };
    saveArchive(archiveCache);
    return archiveCache;
  }
}

function saveArchive(state: IntelligenceArchiveFile): void {
  if (!ARCHIVE_PATH.startsWith(DATA_DIR + path.sep)) return;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${ARCHIVE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, ARCHIVE_PATH);
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeHttpUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!/^https?:\/\//i.test(trimmed)) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.toString();
  } catch {
    return '';
  }
}

function canonicalPublisherDomain(rawUrlOrDomain: string): string {
  try {
    const host = rawUrlOrDomain.includes('://')
      ? new URL(rawUrlOrDomain).hostname.toLowerCase()
      : rawUrlOrDomain.toLowerCase();
    const cleaned = host.replace(/^(www\.|feeds\.|rss\.|m\.|amp\.)+/, '');
    if (cleaned.endsWith('bbci.co.uk') || cleaned.endsWith('bbc.co.uk') || cleaned.endsWith('bbc.com')) {
      return 'bbc.co.uk';
    }
    if (cleaned.endsWith('theguardian.com') || cleaned.endsWith('guardian.co.uk')) {
      return 'theguardian.com';
    }
    if (cleaned.endsWith('aljazeera.com')) return 'aljazeera.com';
    if (cleaned.endsWith('dawn.com')) return 'dawn.com';
    if (cleaned.endsWith('espncricinfo.com')) return 'espncricinfo.com';
    const parts = cleaned.split('.');
    if (parts.length >= 2) {
      return parts.slice(-2).join('.');
    }
    return cleaned;
  } catch {
    return 'unknown';
  }
}

const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'into',
  'after',
  'over',
  'under',
  'amid',
  'says',
  'say',
  'new',
  'live',
  'update',
  'updates',
  'report',
  'reports',
  'are',
  'was',
  'were',
  'have',
  'has',
  'will',
  'could',
  'would',
  'about',
  'more',
  'than',
  'your',
  'what',
  'when',
  'where',
  'who',
  'how',
  'why',
]);

function normalizeTitleTokens(title: string): Set<string> {
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return new Set(tokens);
}

function computeTopicSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size < 2 || b.size < 2) return 0;
  let shared = 0;
  for (const token of a) {
    if (b.has(token)) shared += 1;
  }
  if (shared < 2) return 0;
  const union = a.size + b.size - shared;
  return union > 0 ? shared / union : 0;
}

function classifyNewsCategory(title: string, summary: string, defaultCategory: NewsCategory): NewsCategory {
  const lower = `${title} ${summary}`.toLowerCase();
  if (/\b(earthquake|flood|wildfire|crash|derail|plane crash|emergency alert|cyclone|landslide|explosion|rescue|tsunami)\b/i.test(lower)) {
    return 'Accident & Emergency';
  }
  if (defaultCategory === 'Technology' && /\b(ai|artificial intelligence|llm|openai|gemini|claude|neural|robot|deepmind)\b/i.test(lower)) {
    return 'AI';
  }
  if (/\b(agriculture|wheat|rice crop|farmer|harvest|grain|fertilizer|food prices|cotton)\b/i.test(lower)) {
    return 'Agriculture';
  }
  if (/\b(crude oil|brent|natural gas|opec|petrol|diesel|refinery|solar power|electricity grid|lng|energy)\b/i.test(lower)) {
    return 'Energy';
  }
  if (/\b(tourism|airline|airport|visa|travel|cruise|hotel|unesco heritage)\b/i.test(lower)) {
    return 'Travel & Tourism';
  }
  if ((defaultCategory === 'Business' || defaultCategory === 'World') && /\b(stock|markets?|gold|oil|bitcoin|shares|wall street|ftse|inflation|interest rate|imf|central bank)\b/i.test(lower)) {
    return 'Financial';
  }
  if (defaultCategory === 'Science' && /\b(climate|emissions|environment|glacier|warming|conservation)\b/i.test(lower)) {
    return 'Environment';
  }
  if (defaultCategory === 'World' && /\b(election|parliament|summit|treaty|diplomacy|president|prime minister|senate|nato|un )\b/i.test(lower)) {
    return 'International Politics';
  }
  if (defaultCategory === 'Sports' && /\b(cricket|t20|odi|test match|psl|ipl|babar|pcb|icc)\b/i.test(lower)) {
    return 'Cricket';
  }
  return defaultCategory;
}

function inferGeoMeta(text: string, defaultCountry: string, defaultRegion: string): { country: string; region: string } {
  const t = text.toLowerCase();
  if (/\b(pakistan|islamabad|karachi|lahore|faisalabad|rawalpindi|peshawar|quetta|psx|kse|sbp)\b/.test(t)) {
    return { country: 'Pakistan', region: 'Pakistan' };
  }
  if (/\b(dubai|uae|saudi|riyadh|qatar|doha|oman|israel|gaza|iran|syria|lebanon|middle east)\b/.test(t)) {
    return { country: 'Middle East', region: 'Middle East' };
  }
  if (/\b(india|delhi|mumbai|china|beijing|tokyo|japan|singapore|korea|asia|afghanistan)\b/.test(t)) {
    return { country: 'Asia Pacific', region: 'Asia' };
  }
  if (/\b(uk|britain|london|france|paris|germany|berlin|europe|eu|ukraine|russia|italy|spain)\b/.test(t)) {
    return { country: 'Europe', region: 'Europe' };
  }
  if (/\b(us|u\.s\.|usa|america|washington|new york|canada|trump|fed|nasa)\b/.test(t)) {
    return { country: 'United States', region: 'North America' };
  }
  if (/\b(brazil|argentina|chile|colombia|latin america)\b/.test(t)) {
    return { country: 'South America', region: 'South America' };
  }
  if (/\b(africa|egypt|nigeria|kenya|south africa|sudan)\b/.test(t)) {
    return { country: 'Africa', region: 'Africa' };
  }
  return { country: defaultCountry, region: defaultRegion };
}

function recordAnomaly(
  state: IntelligenceArchiveFile,
  input: Omit<PlatformAnomalyRecord, 'id' | 'status' | 'detectedAt'>,
): void {
  const dup = state.anomalies.find(
    (a) =>
      a.status === 'open' &&
      a.type === input.type &&
      a.title === input.title &&
      a.targetId === input.targetId,
  );
  if (dup) {
    dup.details = input.details;
    dup.detectedAt = new Date().toISOString();
    return;
  }
  state.anomalies.unshift({
    id: `anm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...input,
    status: 'open',
    detectedAt: new Date().toISOString(),
  });
  if (state.anomalies.length > MAX_ANOMALIES) {
    state.anomalies = state.anomalies.slice(0, MAX_ANOMALIES);
  }
}

function recordSuggestion(
  state: IntelligenceArchiveFile,
  input: Omit<PlatformSuggestionRecord, 'id' | 'status' | 'createdAt'>,
): void {
  const dup = state.suggestions.find(
    (s) => s.title === input.title && s.status !== 'dismissed',
  );
  if (dup) return;
  state.suggestions.unshift({
    id: `sug-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...input,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  if (state.suggestions.length > MAX_SUGGESTIONS) {
    state.suggestions = state.suggestions.slice(0, MAX_SUGGESTIONS);
  }
}

interface ParsedFeedEntry {
  title: string;
  summary: string;
  url: string;
  publishedAt: string | null;
  imageUrl?: string;
  discoveredLinkDomain?: string;
}

function extractXmlText(val: unknown): string {
  if (typeof val === 'string') return sanitizeText(val, 400);
  if (val && typeof val === 'object' && '#text' in val && typeof (val as { '#text'?: unknown })['#text'] === 'string') {
    return sanitizeText((val as { '#text': string })['#text'], 400);
  }
  return '';
}

function extractXmlLink(linkField: unknown): string {
  if (typeof linkField === 'string') return sanitizeHttpUrl(linkField);
  if (Array.isArray(linkField)) {
    for (const item of linkField) {
      if (typeof item === 'string') {
        const u = sanitizeHttpUrl(item);
        if (u) return u;
      } else if (item && typeof item === 'object' && '@_href' in item) {
        const u = sanitizeHttpUrl((item as { '@_href'?: unknown })['@_href']);
        if (u) return u;
      }
    }
  } else if (linkField && typeof linkField === 'object' && '@_href' in linkField) {
    return sanitizeHttpUrl((linkField as { '@_href'?: unknown })['@_href']);
  }
  return '';
}

async function fetchSourceEntries(src: AutomationSourceRecord): Promise<ParsedFeedEntry[]> {
  if (src.type === 'usgs_geojson') {
    const res = await fetch(src.url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      features?: Array<{
        id: string;
        properties?: { mag?: number; place?: string; time?: number; url?: string; alert?: string | null };
      }>;
    };
    return (json.features ?? []).slice(0, 12).flatMap((f): ParsedFeedEntry[] => {
      const mag = f.properties?.mag;
      const place = f.properties?.place || 'Monitored Seismic Zone';
      const url = sanitizeHttpUrl(f.properties?.url);
      if (typeof mag !== 'number' || !url) return [];
      const ts = typeof f.properties?.time === 'number' ? new Date(f.properties.time).toISOString() : null;
      return [
        {
          title: `M${mag.toFixed(1)} Earthquake Reported Near ${place}`,
          summary: `Official USGS seismic bulletin: Magnitude ${mag.toFixed(1)} event recorded near ${place}.${f.properties?.alert ? ` PAGER alert level: ${f.properties.alert.toUpperCase()}.` : ''}`,
          url,
          publishedAt: ts,
        },
      ];
    });
  }

  if (src.type === 'hn_api') {
    const res = await fetch(src.url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      hits?: Array<{ objectID: string; title?: string; url?: string; created_at?: string; points?: number }>;
    };
    return (json.hits ?? []).slice(0, 10).flatMap((h): ParsedFeedEntry[] => {
      const url = sanitizeHttpUrl(h.url);
      const title = sanitizeText(h.title, 220);
      if (!title || !url) return [];
      const domain = canonicalPublisherDomain(url);
      return [
        {
          title,
          summary: `Technical publication indexed from ${domain} (${h.points ?? 0} community points). Open the linked publisher report for primary details.`,
          url,
          publishedAt: h.created_at || null,
          discoveredLinkDomain: domain,
        },
      ];
    });
  }

  // RSS / Atom parser
  const res = await fetch(src.url, {
    headers: { 'User-Agent': 'DailyLifeHelper-Verifier/1.0' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const parsed = xmlParser.parse(xml) as {
    rss?: { channel?: { item?: unknown } };
    feed?: { entry?: unknown };
  };

  const rawRss = parsed?.rss?.channel?.item;
  const rawAtom = parsed?.feed?.entry;
  const list = Array.isArray(rawRss)
    ? rawRss
    : rawRss
      ? [rawRss]
      : Array.isArray(rawAtom)
        ? rawAtom
        : rawAtom
          ? [rawAtom]
          : [];

  return list.slice(0, 12).flatMap((entry: Record<string, unknown>): ParsedFeedEntry[] => {
    const title = extractXmlText(entry.title).slice(0, 220);
    const summary = (extractXmlText(entry.description) || extractXmlText(entry.summary) || '').slice(0, 280);
    const url = extractXmlLink(entry.link);
    if (!title || !url) return [];

    const pubRaw =
      typeof entry.pubDate === 'string'
        ? entry.pubDate
        : typeof entry.published === 'string'
          ? entry.published
          : typeof entry.updated === 'string'
            ? entry.updated
            : '';
    let publishedAt: string | null = null;
    if (pubRaw) {
      const d = new Date(pubRaw);
      if (!Number.isNaN(d.getTime())) {
        publishedAt = d.toISOString();
      }
    }

    const mediaThumb = entry['media:thumbnail'] as { '@_url'?: string } | undefined;
    const mediaContent = entry['media:content'] as { '@_url'?: string } | undefined;
    const enclosure = entry['enclosure'] as { '@_url'?: string; '@_type'?: string } | undefined;
    const candidateImg =
      mediaThumb?.['@_url'] ||
      mediaContent?.['@_url'] ||
      (enclosure?.['@_type']?.startsWith('image/') ? enclosure['@_url'] : undefined);
    const imageUrl = sanitizeHttpUrl(candidateImg) || undefined;

    return [{ title, summary, url, publishedAt, imageUrl }];
  });
}

function evaluateVerificationAndPolicy(
  state: IntelligenceArchiveFile,
  source: AutomationSourceRecord,
  entry: ParsedFeedEntry,
  category: NewsCategory,
): {
  verificationStatus: VerificationStatus;
  publishState: PublishState;
  supportingSources: SupportingSourceRef[];
  anomalyFlags: string[];
  publishedAtIso: string;
} {
  const nowIso = new Date().toISOString();
  const anomalyFlags: string[] = [];
  let publishedAtIso = entry.publishedAt || '';
  if (!publishedAtIso) {
    anomalyFlags.push('missing_timestamp');
    publishedAtIso = nowIso;
  }

  const lowerText = `${entry.title} ${entry.summary}`.toLowerCase();
  const sensationalOrUnverified = /\b(rumor|rumour|unconfirmed|unverified|allegedly|shocking secret|miracle cure|click here)\b/i.test(
    lowerText,
  );
  if (sensationalOrUnverified) {
    anomalyFlags.push('unconfirmed_claim_language');
  }

  const tokens = normalizeTitleTokens(entry.title);
  const cutoffMs = Date.now() - 48 * 60 * 60 * 1000;
  const supportingSources: SupportingSourceRef[] = [
    {
      sourceId: source.id,
      sourceName: source.name,
      domain: source.domain,
      url: entry.url,
      collectedAt: nowIso,
    },
  ];
  const seenDomains = new Set<string>([source.domain]);

  for (const existing of state.newsArchive) {
    if (existing.verificationStatus === 'RETRACTED') continue;
    const existingTime = new Date(existing.collectedAt).getTime();
    if (existingTime < cutoffMs) continue;
    const sim = computeTopicSimilarity(tokens, normalizeTitleTokens(existing.headline));
    if (sim >= 0.42) {
      if (!seenDomains.has(existing.sourceDomain)) {
        seenDomains.add(existing.sourceDomain);
        supportingSources.push({
          sourceId: existing.sourceId,
          sourceName: existing.sourceName,
          domain: existing.sourceDomain,
          url: existing.url,
          collectedAt: existing.collectedAt,
        });
      }
      // Also upgrade existing item corroboration if same story arrives from a newly seen independent domain
      if (!existing.supportingSources.some((s) => s.domain === source.domain)) {
        existing.supportingSources.push({
          sourceId: source.id,
          sourceName: source.name,
          domain: source.domain,
          url: entry.url,
          collectedAt: nowIso,
        });
        if (
          existing.supportingSources.length >= 2 &&
          existing.verificationStatus !== 'OFFICIAL SOURCE' &&
          existing.verificationStatus !== 'CORRECTED' &&
          existing.verificationStatus !== 'DISPUTED'
        ) {
          existing.verificationStatus = 'VERIFIED';
          existing.verifiedAt = nowIso;
        }
      }
    }
  }

  let verificationStatus: VerificationStatus = 'DEVELOPING';
  if (source.isOfficialAgency) {
    verificationStatus = 'OFFICIAL SOURCE';
  } else if (sensationalOrUnverified || source.reliabilityTier === 'community_discovered' || anomalyFlags.includes('missing_timestamp')) {
    verificationStatus = 'UNCONFIRMED';
  } else if (supportingSources.length >= 2) {
    verificationStatus = 'VERIFIED';
  } else {
    const pubAgeHours = (Date.now() - new Date(publishedAtIso).getTime()) / (1000 * 60 * 60);
    verificationStatus = pubAgeHours <= 6 ? 'DEVELOPING' : 'DEVELOPING';
  }

  const policy = state.publishPolicies.find((p) => p.category === category);
  let publishState: PublishState = 'published';
  if (policy) {
    if (!policy.autoPublish) {
      publishState = 'held_for_review';
    } else if (verificationStatus === 'UNCONFIRMED' && policy.requireHumanReviewForUnconfirmed) {
      publishState = 'held_for_review';
    } else if (
      policy.minVerification === 'VERIFIED' &&
      verificationStatus !== 'VERIFIED' &&
      verificationStatus !== 'OFFICIAL SOURCE'
    ) {
      publishState = 'held_for_review';
    } else if (policy.minVerification === 'OFFICIAL SOURCE' && verificationStatus !== 'OFFICIAL SOURCE') {
      publishState = 'held_for_review';
    }
  }

  return {
    verificationStatus,
    publishState,
    supportingSources,
    anomalyFlags,
    publishedAtIso,
  };
}

// ---------- JOB EXECUTORS ----------

async function executeNewsCollectorJob(): Promise<string> {
  const state = ensureArchive();
  const approvedSources = state.sources.filter((s) => s.enabled && s.approvalStatus === 'approved');
  let added = 0;
  let updated = 0;
  let failedSources = 0;
  let discoveredCandidates = 0;

  const existingByUrl = new Map<string, ArchivedNewsRecord>();
  for (const item of state.newsArchive) {
    existingByUrl.set(item.url, item);
  }

  const results = await Promise.allSettled(
    approvedSources.map(async (src) => {
      const started = Date.now();
      try {
        const entries = await fetchSourceEntries(src);
        src.lastCheckedAt = new Date().toISOString();
        src.lastSuccessAt = src.lastCheckedAt;
        src.lastError = null;
        src.consecutiveFailures = 0;
        recordProviderCall(src.type === 'usgs_geojson' ? 'usgs_gdacs' : 'news_rss', true, Date.now() - started);
        return { src, entries, ok: true as const };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Feed request failed';
        src.lastCheckedAt = new Date().toISOString();
        src.lastError = msg;
        src.consecutiveFailures += 1;
        recordProviderCall(src.type === 'usgs_geojson' ? 'usgs_gdacs' : 'news_rss', false, Date.now() - started, msg);
        return { src, entries: [] as ParsedFeedEntry[], ok: false as const, error: msg };
      }
    }),
  );

  const newlyCollected: ArchivedNewsRecord[] = [];
  const candidateDomains = new Set<string>();

  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    const { src, entries, ok } = r.value;
    if (!ok) {
      failedSources += 1;
      if (src.consecutiveFailures >= 3) {
        recordAnomaly(state, {
          type: 'source_failure',
          severity: 'warning',
          title: `Feed unreachable: ${src.name}`,
          details: `${src.consecutiveFailures} consecutive failures (${src.lastError || 'timeout'}).`,
          targetId: src.id,
        });
      }
      continue;
    }

    for (const entry of entries) {
      if (entry.discoveredLinkDomain && !candidateDomains.has(entry.discoveredLinkDomain)) {
        candidateDomains.add(entry.discoveredLinkDomain);
      }

      const existing = existingByUrl.get(entry.url);
      if (existing) {
        if (entry.summary && entry.summary.length > existing.summary.length + 25) {
          existing.summary = entry.summary;
          updated += 1;
        }
        continue;
      }

      const category = classifyNewsCategory(entry.title, entry.summary, src.defaultCategory);
      const geo = inferGeoMeta(`${entry.title} ${entry.summary}`, src.defaultCountry, src.defaultRegion);
      const evaluation = evaluateVerificationAndPolicy(state, src, entry, category);

      if (evaluation.anomalyFlags.includes('missing_timestamp')) {
        recordAnomaly(state, {
          type: 'missing_timestamp',
          severity: 'info',
          title: `Missing publication timestamp from ${src.name}`,
          details: `Headline "${entry.title.slice(0, 90)}" arrived without a valid timestamp; fallback collection time used and held appropriately.`,
          targetId: src.id,
        });
      }

      if (evaluation.verificationStatus === 'UNCONFIRMED') {
        recordAnomaly(state, {
          type: 'unconfirmed_claim',
          severity: 'info',
          title: `Unconfirmed single-source claim held/flagged: ${entry.title.slice(0, 70)}`,
          details: `Source: ${src.name} (${src.domain}). Flags: ${evaluation.anomalyFlags.join(', ') || 'Single uncorroborated report'}.`,
          targetId: src.id,
        });
      }

      const ageHrs = (Date.now() - new Date(evaluation.publishedAtIso).getTime()) / 3_600_000;
      const isBreaking =
        ageHrs >= 0 &&
        ageHrs <= 18 &&
        ['World', 'Pakistan', 'International Politics', 'Accident & Emergency', 'Business', 'Financial'].includes(category);

      const rec: ArchivedNewsRecord = {
        id: `arc-${Date.now().toString(36)}-${crypto.createHash('sha1').update(entry.url).digest('hex').slice(0, 8)}`,
        headline: entry.title,
        summary: entry.summary || 'Open the verified publisher link for complete reporting.',
        category,
        country: geo.country,
        region: geo.region,
        sourceId: src.id,
        sourceName: src.name,
        sourceDomain: src.domain,
        url: entry.url,
        imageUrl: entry.imageUrl,
        publishedAt: evaluation.publishedAtIso,
        eventDate: evaluation.publishedAtIso.slice(0, 10),
        collectedAt: new Date().toISOString(),
        verifiedAt:
          evaluation.verificationStatus === 'VERIFIED' || evaluation.verificationStatus === 'OFFICIAL SOURCE'
            ? new Date().toISOString()
            : null,
        verificationStatus: evaluation.verificationStatus,
        publishState: evaluation.publishState,
        isBreaking,
        supportingSources: evaluation.supportingSources,
        anomalyFlags: evaluation.anomalyFlags,
        correctionHistory: [],
      };

      existingByUrl.set(entry.url, rec);
      newlyCollected.push(rec);
      src.itemsCollected += 1;
      added += 1;
    }
  }

  // Record notable independent technical/research domains as pending_review source discovery suggestions only (never auto-trusted)
  const trustedResearchDomains = ['reuters.com', 'apnews.com', 'nasa.gov', 'who.int', 'un.org', 'arxiv.org', 'nature.com', 'worldbank.org', 'imf.org'];
  for (const dom of candidateDomains) {
    if (
      trustedResearchDomains.includes(dom) &&
      !state.sources.some((s) => s.domain === dom)
    ) {
      discoveredCandidates += 1;
      recordSuggestion(state, {
        category: 'source_discovery',
        title: `Candidate publisher domain observed: ${dom}`,
        rationale: `Multiple primary technical/news links reference ${dom}. Admin review required before adding or approving any feed URL.`,
        suggestedAction: `Inspect official RSS/Atom endpoint for ${dom} in Automation -> Sources & Discovery.`,
      });
    }
  }

  state.newsArchive = [...newlyCollected, ...state.newsArchive]
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
    .slice(0, MAX_NEWS_ARCHIVE);

  saveArchive(state);
  return `Polled ${approvedSources.length} approved sources: +${added} archived, ${updated} updated, ${failedSources} failed${discoveredCandidates > 0 ? `, ${discoveredCandidates} candidate suggestion(s)` : ''}.`;
}

async function executeMarketArchiverJob(): Promise<string> {
  const state = ensureArchive();
  const [markets, fx] = await Promise.all([fetchMarketsData(), fetchCurrencyRates('USD')]);
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);
  let archivedCount = 0;
  let anomalyCount = 0;

  const latestByAsset = new Map<string, MarketArchivePointRecord>();
  for (const pt of state.marketHistoryArchive) {
    if (!latestByAsset.has(pt.assetKey)) {
      latestByAsset.set(pt.assetKey, pt);
    }
  }

  const candidates: Array<{
    assetKey: string;
    assetLabel: string;
    category: string;
    unit: string;
    currency: string;
    value: number | null | undefined;
    sourceName: string;
  }> = [];

  for (const q of markets.quotes) {
    candidates.push({
      assetKey: q.symbol,
      assetLabel: q.name,
      category: q.category,
      unit: q.unit,
      currency: q.currency,
      value: q.price,
      sourceName: q.sourceName,
    });
  }

  if (markets.pakistanBullion) {
    candidates.push({
      assetKey: 'PK_GOLD_24K_TOLA',
      assetLabel: 'Pakistan Gold 24K (Tola)',
      category: 'precious_metal',
      unit: 'PKR / Tola',
      currency: 'PKR',
      value: markets.pakistanBullion.perTola24k,
      sourceName: 'Derived (XAU/USD × USD/PKR)',
    });
    candidates.push({
      assetKey: 'PK_SILVER_TOLA',
      assetLabel: 'Pakistan Silver (Tola)',
      category: 'precious_metal',
      unit: 'PKR / Tola',
      currency: 'PKR',
      value: markets.pakistanBullion.silverPerTolaPkr,
      sourceName: 'Derived (XAG/USD × USD/PKR)',
    });
  }

  for (const f of markets.fuelPakistan ?? []) {
    candidates.push({
      assetKey: `FUEL:${f.id}`,
      assetLabel: f.name,
      category: 'fuel',
      unit: f.unit,
      currency: f.currency,
      value: f.price,
      sourceName: f.sourceName,
    });
  }

  const fxPairs: Array<[string, string, number | undefined]> = [
    ['FX:USD_PKR', 'USD / PKR', fx.rates['PKR']],
    ['FX:EUR_USD', 'EUR / USD', fx.rates['EUR'] ? Number((1 / fx.rates['EUR']).toFixed(4)) : undefined],
    ['FX:GBP_PKR', 'GBP / PKR', fx.rates['PKR'] && fx.rates['GBP'] ? Number((fx.rates['PKR'] / fx.rates['GBP']).toFixed(2)) : undefined],
    ['FX:USD_AED', 'USD / AED', fx.rates['AED']],
    ['FX:USD_SAR', 'USD / SAR', fx.rates['SAR']],
  ];
  for (const [key, label, val] of fxPairs) {
    candidates.push({
      assetKey: key,
      assetLabel: label,
      category: 'forex',
      unit: key.endsWith('USD') ? 'USD' : key.slice(-3),
      currency: key.endsWith('USD') ? 'USD' : key.slice(-3),
      value: val,
      sourceName: fx.sourceName,
    });
  }

  for (const veg of markets.produceSnapshot?.vegetables ?? []) {
    if (veg.perKgEstimate !== null) {
      candidates.push({
        assetKey: `PRODUCE:${veg.id}`,
        assetLabel: `${veg.name} (${markets.produceSnapshot?.city || 'Lahore'})`,
        category: 'produce',
        unit: 'PKR / Kg est.',
        currency: 'PKR',
        value: veg.perKgEstimate,
        sourceName: veg.sourceName,
      });
    }
  }

  const newPoints: MarketArchivePointRecord[] = [];
  for (const item of candidates) {
    if (item.value === null || item.value === undefined) continue;
    if (!Number.isFinite(item.value) || item.value <= 0) {
      anomalyCount += 1;
      recordAnomaly(state, {
        type: 'invalid_price',
        severity: 'critical',
        title: `Invalid market reading ignored: ${item.assetLabel}`,
        details: `Received non-positive/NaN value (${String(item.value)}) from ${item.sourceName}.`,
        targetId: item.assetKey,
      });
      continue;
    }

    const prev = latestByAsset.get(item.assetKey);
    let changePct: number | null = null;
    let anomalyFlag: string | undefined;

    if (prev && prev.value > 0) {
      changePct = Number((((item.value - prev.value) / prev.value) * 100).toFixed(2));
      const spikeThreshold = item.category === 'produce' ? 30 : 15;
      if (Math.abs(changePct) >= spikeThreshold) {
        anomalyFlag = `swing_${changePct >= 0 ? 'up' : 'down'}_${Math.abs(changePct)}%`;
        anomalyCount += 1;
        recordAnomaly(state, {
          type: 'market_spike',
          severity: 'warning',
          title: `Unusual price swing on ${item.assetLabel}: ${changePct > 0 ? '+' : ''}${changePct}%`,
          details: `Moved from ${prev.value} (${prev.timestamp.slice(0, 16)}) to ${item.value} ${item.unit}. Verify upstream quote integrity.`,
          targetId: item.assetKey,
        });
      }

      // Skip identical duplicate within the same 45-minute window unless date changed
      const ageMins = (Date.now() - new Date(prev.timestamp).getTime()) / 60_000;
      if (ageMins < 45 && prev.date === todayStr && Math.abs(item.value - prev.value) < 1e-6) {
        continue;
      }
    }

    const pt: MarketArchivePointRecord = {
      id: `mkt-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
      assetKey: item.assetKey,
      assetLabel: item.assetLabel,
      category: item.category,
      unit: item.unit,
      currency: item.currency,
      value: Number(item.value.toFixed(4)),
      previousValue: prev?.value ?? null,
      changePct,
      sourceName: item.sourceName,
      timestamp: nowIso,
      date: todayStr,
      anomalyFlag,
    };
    newPoints.push(pt);
    latestByAsset.set(item.assetKey, pt);
    archivedCount += 1;
  }

  state.marketHistoryArchive = [...newPoints, ...state.marketHistoryArchive].slice(0, MAX_MARKET_ARCHIVE);
  saveArchive(state);
  return `Archived ${archivedCount} market/currency/produce snapshot(s) across ${latestByAsset.size} tracked assets (${anomalyCount} anomaly alert(s)).`;
}

async function executeFreshnessAuditJob(): Promise<string> {
  const state = ensureArchive();
  const staleThresholdMs = 12 * 60 * 60 * 1000;
  let staleCount = 0;
  let suggestionsAdded = 0;

  for (const src of state.sources) {
    if (!src.enabled || src.approvalStatus !== 'approved') continue;
    if (src.lastSuccessAt) {
      const age = Date.now() - new Date(src.lastSuccessAt).getTime();
      if (age > staleThresholdMs) {
        staleCount += 1;
        recordAnomaly(state, {
          type: 'stale_feed',
          severity: 'warning',
          title: `Stale source feed: ${src.name}`,
          details: `No successful update in over 12 hours (last success: ${src.lastSuccessAt}).`,
          targetId: src.id,
        });
      }
    }
  }

  // Check category coverage over the last 48 hours
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recentCounts = new Map<string, number>();
  for (const item of state.newsArchive) {
    if (new Date(item.collectedAt).getTime() >= cutoff && item.publishState === 'published') {
      recentCounts.set(item.category, (recentCounts.get(item.category) || 0) + 1);
    }
  }

  const keyDesks: NewsCategory[] = ['Pakistan', 'World', 'Business', 'Technology', 'Science', 'Education', 'Accident & Emergency'];
  for (const cat of keyDesks) {
    if ((recentCounts.get(cat) || 0) === 0 && state.newsArchive.length > 0) {
      suggestionsAdded += 1;
      recordSuggestion(state, {
        category: 'coverage_gap',
        title: `Low recent coverage in ${cat} desk`,
        rationale: `Zero published verified items archived under "${cat}" in the last 48 hours.`,
        suggestedAction: `Review or approve an additional independent verified RSS source for ${cat}.`,
      });
    }
  }

  // Honest integration gap suggestions (no secret exposure)
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    recordSuggestion(state, {
      category: 'integration_hint',
      title: 'Enable Gemini narrative synthesis for Daily Briefings & Archive QA',
      rationale: 'GEMINI_API_KEY is not configured; briefings and historical search currently use deterministic archive compilation.',
      suggestedAction: 'Add GEMINI_API_KEY in platform Secrets when ready for AI narrative briefings.',
    });
  }

  saveArchive(state);
  return `Audited ${state.sources.filter((s) => s.enabled).length} sources (${staleCount} stale), checked 7 key category desks (${suggestionsAdded} new gap notes).`;
}

export async function buildDailyBriefingForDate(targetDate?: string): Promise<DailyBriefingDocument> {
  const state = ensureArchive();
  const dateStr = targetDate && /^\d{4}-\d{2}-\d{2}$/.test(targetDate) ? targetDate : new Date().toISOString().slice(0, 10);

  const dayNews = state.newsArchive.filter(
    (n) =>
      (n.eventDate === dateStr || n.collectedAt.slice(0, 10) === dateStr) &&
      n.publishState === 'published' &&
      n.verificationStatus !== 'RETRACTED',
  );

  // Fallback to latest 24h published archive if today's UTC midnight just rolled over
  const effectiveNews =
    dayNews.length > 0
      ? dayNews
      : state.newsArchive
          .filter(
            (n) =>
              Date.now() - new Date(n.collectedAt).getTime() <= 36 * 60 * 60 * 1000 &&
              n.publishState === 'published' &&
              n.verificationStatus !== 'RETRACTED',
          )
          .slice(0, 120);

  const dayMarkets = state.marketHistoryArchive.filter((m) => m.date === dateStr);
  const latestMarketsMap = new Map<string, MarketArchivePointRecord>();
  for (const pt of dayMarkets.length > 0 ? dayMarkets : state.marketHistoryArchive) {
    if (!latestMarketsMap.has(pt.assetKey)) latestMarketsMap.set(pt.assetKey, pt);
  }
  const marketList = Array.from(latestMarketsMap.values());

  const { announcements } = getPublicSiteConfig();
  const activeAnnouncements = announcements.filter((a) => a.active);

  const pickDeskStories = (categories: NewsCategory[], countryMatch?: string) =>
    effectiveNews
      .filter((n) => categories.includes(n.category) || (countryMatch && n.country === countryMatch))
      .sort((a, b) => {
        const rank = (v: VerificationStatus) =>
          v === 'OFFICIAL SOURCE' ? 4 : v === 'VERIFIED' ? 3 : v === 'CORRECTED' ? 2 : 1;
        return rank(b.verificationStatus) - rank(a.verificationStatus);
      })
      .slice(0, 5);

  const makeNewsDesk = (
    deskId: string,
    deskTitle: string,
    categories: NewsCategory[],
    countryMatch?: string,
  ): DailyBriefingDesk => {
    const items = pickDeskStories(categories, countryMatch);
    return {
      deskId,
      deskTitle,
      categories,
      summaryBullets:
        items.length > 0
          ? items.map(
              (n) =>
                `[${n.verificationStatus}] ${n.headline} — ${n.sourceName}${n.supportingSources.length > 1 ? ` (+${n.supportingSources.length - 1} corroborated source)` : ''}`,
            )
          : [`No verified archived stories available for ${deskTitle} on ${dateStr}.`],
      highlights: items.map((n) => ({
        id: n.id,
        title: n.headline,
        sourceName: n.sourceName,
        url: n.url,
        verificationStatus: n.verificationStatus,
        publishedAt: n.publishedAt,
      })),
    };
  };

  const marketKeyOrder = [
    'GC=F',
    'PK_GOLD_24K_TOLA',
    'SI=F',
    'BZ=F',
    'FX:USD_PKR',
    '^GSPC',
    'KSE100.KA',
    'BTC-USD',
    'FUEL:pk-petrol',
    'FUEL:pk-diesel',
  ];
  const prioritizedMarkets = [
    ...marketKeyOrder.map((k) => latestMarketsMap.get(k)).filter((x): x is MarketArchivePointRecord => Boolean(x)),
    ...marketList.filter((m) => !marketKeyOrder.includes(m.assetKey)),
  ].slice(0, 10);

  const marketsDesk: DailyBriefingDesk = {
    deskId: 'markets',
    deskTitle: 'Markets & Prices Snapshot Desk',
    categories: ['Gold', 'Oil', 'Forex', 'Stocks', 'Crypto', 'Fuel'],
    summaryBullets:
      prioritizedMarkets.length > 0
        ? prioritizedMarkets.map(
            (m) =>
              `${m.assetLabel}: ${m.value.toLocaleString()} ${m.unit}${m.changePct !== null ? ` (${m.changePct >= 0 ? '+' : ''}${m.changePct}%)` : ''} [${m.sourceName}]`,
          )
        : [`No archived market price snapshots recorded for ${dateStr}.`],
    highlights: prioritizedMarkets.map((m) => ({
      id: m.id,
      title: m.assetLabel,
      sourceName: m.sourceName,
      metricValue: `${m.value.toLocaleString()} ${m.unit}`,
      publishedAt: m.timestamp,
    })),
  };

  const hazardStories = pickDeskStories(['Accident & Emergency', 'Energy', 'Agriculture']);
  const announcementsDesk: DailyBriefingDesk = {
    deskId: 'announcements_hazards',
    deskTitle: 'Important Announcements & Hazards Desk',
    categories: ['Accident & Emergency', 'Energy', 'Agriculture', 'Platform Bulletins'],
    summaryBullets: [
      ...activeAnnouncements.slice(0, 3).map((a) => `[ADMIN ANNOUNCEMENT · ${a.targetSection}] ${a.title}: ${a.message}`),
      ...hazardStories.map((n) => `[${n.verificationStatus}] ${n.headline} (${n.sourceName})`),
    ],
    highlights: [
      ...activeAnnouncements.slice(0, 3).map((a) => ({
        id: a.id,
        title: `${a.title}: ${a.message}`,
        sourceName: 'Platform Administration',
        verificationStatus: 'OFFICIAL SOURCE' as VerificationStatus,
        publishedAt: a.updatedAt,
      })),
      ...hazardStories.map((n) => ({
        id: n.id,
        title: n.headline,
        sourceName: n.sourceName,
        url: n.url,
        verificationStatus: n.verificationStatus,
        publishedAt: n.publishedAt,
      })),
    ],
  };
  if (announcementsDesk.summaryBullets.length === 0) {
    announcementsDesk.summaryBullets = [`No emergency hazards or special platform announcements recorded for ${dateStr}.`];
  }

  const desks: DailyBriefingDesk[] = [
    makeNewsDesk('world', 'World Desk', ['World', 'International Politics']),
    makeNewsDesk('local', 'Local & National (Pakistan) Desk', ['Pakistan', 'Cricket'], 'Pakistan'),
    makeNewsDesk('tech', 'Technology & AI Desk', ['Technology', 'AI']),
    makeNewsDesk('business', 'Business & Economy Desk', ['Business', 'Financial', 'Economy']),
    marketsDesk,
    makeNewsDesk('science_edu', 'Science & Education Desk', ['Science', 'Environment', 'Education', 'Health & Lifestyle']),
    announcementsDesk,
  ];

  const verifiedCount = effectiveNews.filter(
    (n) => n.verificationStatus === 'VERIFIED' || n.verificationStatus === 'OFFICIAL SOURCE',
  ).length;

  let executiveSummary = `Daily Intelligence Briefing for ${dateStr}: compiled strictly from ${effectiveNews.length} archived stories (${verifiedCount} multi-source verified or official agency bulletins) and ${marketList.length} archived market/currency snapshots.`;

  // Optional Gemini synthesis grounded strictly in compiled facts
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  let aiEnhanced = false;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && (effectiveNews.length > 0 || marketList.length > 0)) {
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      const bulletContext = desks
        .map((d) => `${d.deskTitle}:\n${d.summaryBullets.slice(0, 3).map((b) => `- ${b}`).join('\n')}`)
        .join('\n\n');
      const resp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Write a concise, objective 3-sentence executive summary of today's (${dateStr}) briefing strictly from these archived records without adding or inventing any external facts:\n\n${bulletContext}`,
              },
            ],
          },
        ],
      });
      const aiText = resp.text?.trim();
      if (aiText && aiText.length > 30) {
        executiveSummary = aiText.slice(0, 900);
        aiEnhanced = true;
      }
    } catch {
      // Fall back cleanly to deterministic archive summary
    }
  }

  const doc: DailyBriefingDocument = {
    id: `brf-${dateStr}`,
    date: dateStr,
    generatedAt: new Date().toISOString(),
    aiEnhanced,
    executiveSummary,
    totalVerifiedStories: effectiveNews.length,
    totalMarketAssets: marketList.length,
    desks,
  };

  const idx = state.dailyBriefings.findIndex((b) => b.date === dateStr);
  if (idx >= 0) state.dailyBriefings[idx] = doc;
  else state.dailyBriefings.unshift(doc);
  state.dailyBriefings = state.dailyBriefings
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, MAX_BRIEFINGS);

  saveArchive(state);
  return doc;
}

async function executeDailyBriefingJob(): Promise<string> {
  const doc = await buildDailyBriefingForDate();
  return `Generated 7-desk briefing for ${doc.date}: ${doc.totalVerifiedStories} stories, ${doc.totalMarketAssets} assets${doc.aiEnhanced ? ' (Gemini executive synthesis)' : ''}.`;
}

async function executeAutoBackupJob(): Promise<string> {
  const policy = getBackupPolicySettings();
  if (!policy.enabled) {
    return 'Automated backup schedule is currently paused in Backup Policy.';
  }
  const backup = createDatabaseBackup('automation-scheduler');
  const pruned = pruneOldDatabaseBackups(policy.retentionDays, policy.maxSnapshots);
  return `Created integrity-verified backup ${backup.filename} (${backup.encrypted ? 'AES-256-GCM encrypted' : 'SHA-256 verified'}); pruned ${pruned} expired snapshot(s).`;
}

async function executePriceAlertMonitorJob(): Promise<string> {
  const result = await runScheduledAlertCheck();
  return `Evaluated ${result.checked} active price alert rule(s); ${result.newlyTriggered.length} triggered.`;
}

// ---------- SCHEDULER & JOB RUNNER ----------

export async function runAutomationJobById(
  jobId: string,
  trigger: 'scheduler' | 'manual' | 'bootstrap' = 'manual',
): Promise<{ ok: boolean; summary: string; durationMs: number }> {
  const state = ensureArchive();
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) {
    return { ok: false, summary: 'Automation job not found.', durationMs: 0 };
  }
  if (runningJobs.has(jobId)) {
    return { ok: false, summary: 'Job is already executing (lock active).', durationMs: 0 };
  }

  runningJobs.add(jobId);
  const startedAt = Date.now();
  job.status = 'running';
  job.lastRunAt = new Date().toISOString();
  saveArchive(state);

  let ok = true;
  let summary = '';
  try {
    if (jobId === 'job_news_collector') summary = await executeNewsCollectorJob();
    else if (jobId === 'job_market_archiver') summary = await executeMarketArchiverJob();
    else if (jobId === 'job_freshness_anomaly_audit') summary = await executeFreshnessAuditJob();
    else if (jobId === 'job_daily_briefing') summary = await executeDailyBriefingJob();
    else if (jobId === 'job_auto_backup') summary = await executeAutoBackupJob();
    else if (jobId === 'job_price_alert_monitor') summary = await executePriceAlertMonitorJob();
    else throw new Error(`Unknown job ID: ${jobId}`);
  } catch (err) {
    ok = false;
    summary = err instanceof Error ? err.message : 'Job execution failed.';
    recordSystemError(`Automation:${jobId}`, summary);
  } finally {
    runningJobs.delete(jobId);
  }

  const latestState = ensureArchive();
  const latestJob = latestState.jobs.find((j) => j.id === jobId);
  const durationMs = Date.now() - startedAt;

  if (latestJob) {
    latestJob.lastDurationMs = durationMs;
    latestJob.runCount += 1;
    if (ok) {
      latestJob.status = latestJob.enabled ? 'idle' : 'paused';
      latestJob.lastSuccessAt = new Date().toISOString();
      latestJob.lastSummary = summary;
      latestJob.lastError = null;
      latestJob.consecutiveFailures = 0;
      latestJob.nextRunAt = new Date(Date.now() + latestJob.intervalMinutes * 60_000).toISOString();
    } else {
      latestJob.status = 'error';
      latestJob.lastError = summary;
      latestJob.consecutiveFailures += 1;
      // Bounded backoff up to 60 minutes on repeated failures
      const backoffMins = Math.min(60, Math.max(2, Math.pow(2, latestJob.consecutiveFailures)));
      latestJob.nextRunAt = new Date(Date.now() + backoffMins * 60_000).toISOString();
    }

    latestState.jobLogs.unshift({
      id: `jlog-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      jobId,
      jobName: latestJob.name,
      trigger,
      ok,
      durationMs,
      summary,
      timestamp: new Date().toISOString(),
    });
    if (latestState.jobLogs.length > MAX_JOB_LOGS) {
      latestState.jobLogs = latestState.jobLogs.slice(0, MAX_JOB_LOGS);
    }
    saveArchive(latestState);
  }

  return { ok, summary, durationMs };
}

export function startPersistentAutomationScheduler(): void {
  const state = ensureArchive();

  // Sync auto_backup interval with BackupPolicy settings
  const policy = getBackupPolicySettings();
  const backupJob = state.jobs.find((j) => j.id === 'job_auto_backup');
  if (backupJob) {
    backupJob.intervalMinutes = policy.frequency === 'weekly' ? 7 * 1440 : 1440;
    backupJob.enabled = policy.enabled;
    if (!policy.enabled) backupJob.status = 'paused';
    saveArchive(state);
  }

  if (!hooksRegistered) {
    hooksRegistered = true;
    const flushOnExit = () => {
      try {
        if (archiveCache) saveArchive(archiveCache);
      } catch {
        // Ignore shutdown save race
      }
    };
    process.once('SIGINT', flushOnExit);
    process.once('SIGTERM', flushOnExit);
  }

  if (!schedulerTimer) {
    schedulerTimer = setInterval(() => {
      const cur = ensureArchive();
      const now = Date.now();
      for (const job of cur.jobs) {
        if (!job.enabled || job.status === 'paused' || runningJobs.has(job.id)) continue;
        const due = !job.nextRunAt || new Date(job.nextRunAt).getTime() <= now;
        if (due) {
          void runAutomationJobById(job.id, 'scheduler');
        }
      }
    }, 60_000);
  }

  // Non-blocking initial archive bootstrap when archive is empty
  if (state.newsArchive.length === 0 || state.marketHistoryArchive.length === 0 || state.dailyBriefings.length === 0) {
    setTimeout(() => {
      void (async () => {
        try {
          if (ensureArchive().newsArchive.length === 0) {
            await runAutomationJobById('job_news_collector', 'bootstrap');
          }
          if (ensureArchive().marketHistoryArchive.length === 0) {
            await runAutomationJobById('job_market_archiver', 'bootstrap');
          }
          if (ensureArchive().dailyBriefings.length === 0) {
            await runAutomationJobById('job_daily_briefing', 'bootstrap');
          }
          await runAutomationJobById('job_freshness_anomaly_audit', 'bootstrap');
        } catch {
          // Non-fatal bootstrap error
        }
      })();
    }, 2500);
  }
}

// ---------- PUBLIC ARCHIVE, BRIEFINGS & NEWS ENRICHMENT ----------

export function getLatestDailyBriefings(limit = 7): {
  latest: DailyBriefingDocument | null;
  history: DailyBriefingDocument[];
  lastUpdated: string;
} {
  const state = ensureArchive();
  return {
    latest: state.dailyBriefings[0] ?? null,
    history: state.dailyBriefings.slice(0, limit),
    lastUpdated: state.dailyBriefings[0]?.generatedAt ?? new Date().toISOString(),
  };
}

export function getVerificationEnrichmentForLiveNews(items: NewsItem[]): NewsItem[] {
  const state = ensureArchive();
  const byUrl = new Map<string, ArchivedNewsRecord>();
  for (const arc of state.newsArchive) {
    byUrl.set(arc.url, arc);
  }
  const archivedByUrlOrTitle = state.newsArchive;

  return items
    .map((item): NewsItem | null => {
      const exact = byUrl.get(item.url);
      if (exact) {
        if (exact.publishState === 'retracted' || exact.publishState === 'rejected') {
          return null;
        }
        return {
          ...item,
          verificationStatus: exact.verificationStatus,
          supportingSourcesCount: exact.supportingSources.length,
          supportingSources: exact.supportingSources.map((s) => ({
            sourceName: s.sourceName,
            domain: s.domain,
            url: s.url,
          })),
          correctionCount: exact.correctionHistory.length,
        };
      }
      // Infer baseline verification cleanly when not yet in cycle archive
      const dom = canonicalPublisherDomain(item.url);
      const tokens = normalizeTitleTokens(item.title);
      const matches = new Set<string>([dom]);
      for (const arc of archivedByUrlOrTitle.slice(0, 250)) {
        if (arc.verificationStatus === 'RETRACTED') continue;
        if (computeTopicSimilarity(tokens, normalizeTitleTokens(arc.headline)) >= 0.45) {
          matches.add(arc.sourceDomain);
        }
      }
      const isOfficial = dom === 'usgs.gov' || dom === 'gdacs.org' || item.sourceName.includes('USGS') || item.sourceName.includes('GDACS');
      const verificationStatus: VerificationStatus = isOfficial
        ? 'OFFICIAL SOURCE'
        : matches.size >= 2
          ? 'VERIFIED'
          : 'DEVELOPING';
      return {
        ...item,
        verificationStatus,
        supportingSourcesCount: matches.size,
      };
    })
    .filter((x): x is NewsItem => x !== null);
}

export interface ArchiveSearchFilters {
  q?: string;
  date?: string; // YYYY-MM-DD
  range?: 'all' | 'today' | 'yesterday' | '7d' | '30d';
  category?: string;
  country?: string;
  verification?: string;
  limit?: number;
}

export function searchHistoricalArchive(filters: ArchiveSearchFilters) {
  const state = ensureArchive();
  const now = Date.now();
  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(now - 86_400_000).toISOString().slice(0, 10);

  let effectiveDate = filters.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date) ? filters.date : undefined;
  let cutoffMs = 0;

  if (!effectiveDate && filters.range) {
    if (filters.range === 'today') effectiveDate = todayStr;
    else if (filters.range === 'yesterday') effectiveDate = yesterdayStr;
    else if (filters.range === '7d') cutoffMs = now - 7 * 86_400_000;
    else if (filters.range === '30d') cutoffMs = now - 30 * 86_400_000;
  }

  const qLower = (filters.q || '').trim().toLowerCase();
  const qTokens = qLower.split(/\s+/).filter(Boolean);
  const catLower = (filters.category || '').trim().toLowerCase();
  const countryLower = (filters.country || '').trim().toLowerCase();
  const verUpper = (filters.verification || '').trim().toUpperCase();
  const limit = Math.min(100, Math.max(1, filters.limit ?? 30));

  const newsMatches = state.newsArchive.filter((n) => {
    if (n.publishState !== 'published') return false;
    if (effectiveDate && n.eventDate !== effectiveDate && n.collectedAt.slice(0, 10) !== effectiveDate) {
      return false;
    }
    if (cutoffMs && new Date(n.publishedAt).getTime() < cutoffMs) return false;
    if (catLower && catLower !== 'all' && n.category.toLowerCase() !== catLower) return false;
    if (countryLower && countryLower !== 'all' && countryLower !== 'worldwide') {
      if (!`${n.country} ${n.region} ${n.headline}`.toLowerCase().includes(countryLower)) return false;
    }
    if (verUpper && verUpper !== 'ALL' && n.verificationStatus !== verUpper) return false;
    if (qTokens.length > 0) {
      const hay = `${n.headline} ${n.summary} ${n.category} ${n.country} ${n.sourceName}`.toLowerCase();
      if (!qTokens.every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });

  const marketMatches = state.marketHistoryArchive.filter((m) => {
    if (effectiveDate && m.date !== effectiveDate) return false;
    if (cutoffMs && new Date(m.timestamp).getTime() < cutoffMs) return false;
    if (qTokens.length > 0) {
      const hay = `${m.assetKey} ${m.assetLabel} ${m.category} ${m.sourceName}`.toLowerCase();
      if (!qTokens.every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });

  const availableDates = Array.from(
    new Set([
      ...state.newsArchive.map((n) => n.eventDate),
      ...state.marketHistoryArchive.map((m) => m.date),
    ]),
  )
    .sort((a, b) => (a < b ? 1 : -1))
    .slice(0, 45);

  return {
    news: newsMatches.slice(0, limit),
    markets: marketMatches.slice(0, 40),
    totalNewsMatches: newsMatches.length,
    totalMarketMatches: marketMatches.length,
    totalArchiveNews: state.newsArchive.length,
    totalArchiveMarkets: state.marketHistoryArchive.length,
    availableDates,
    searchedDate: effectiveDate ?? null,
    range: filters.range ?? 'all',
  };
}

// ---------- ADMIN AUTOMATION & VERIFICATION CONTROLS ----------

export function getAutomationDashboardState() {
  const state = ensureArchive();
  return {
    jobs: state.jobs,
    jobLogs: state.jobLogs.slice(0, 60),
    sources: state.sources,
    publishPolicies: state.publishPolicies,
    verificationQueue: state.newsArchive.slice(0, 120),
    stats: {
      totalArchivedNews: state.newsArchive.length,
      publishedCount: state.newsArchive.filter((n) => n.publishState === 'published').length,
      heldForReviewCount: state.newsArchive.filter((n) => n.publishState === 'held_for_review').length,
      verifiedCount: state.newsArchive.filter(
        (n) => n.verificationStatus === 'VERIFIED' || n.verificationStatus === 'OFFICIAL SOURCE',
      ).length,
      correctedOrRetractedCount: state.newsArchive.filter(
        (n) => n.verificationStatus === 'CORRECTED' || n.verificationStatus === 'RETRACTED',
      ).length,
      totalMarketSnapshots: state.marketHistoryArchive.length,
      totalBriefings: state.dailyBriefings.length,
      approvedSourcesCount: state.sources.filter((s) => s.approvalStatus === 'approved').length,
      pendingSourcesCount: state.sources.filter((s) => s.approvalStatus === 'pending_review').length,
      openAnomaliesCount: state.anomalies.filter((a) => a.status === 'open').length,
      pendingSuggestionsCount: state.suggestions.filter((s) => s.status === 'pending').length,
    },
    anomalies: state.anomalies.slice(0, 60),
    suggestions: state.suggestions.slice(0, 40),
    latestBriefing: state.dailyBriefings[0] ?? null,
  };
}

export function updateAutomationJobConfig(
  jobId: string,
  patch: { enabled?: boolean; intervalMinutes?: number },
): AutomationJobRecord | null {
  const state = ensureArchive();
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return null;

  if (typeof patch.enabled === 'boolean') {
    job.enabled = patch.enabled;
    job.status = patch.enabled ? 'idle' : 'paused';
  }
  if (typeof patch.intervalMinutes === 'number' && Number.isFinite(patch.intervalMinutes)) {
    const clamped = Math.min(10080, Math.max(5, Math.round(patch.intervalMinutes)));
    job.intervalMinutes = clamped;
    if (job.enabled) {
      job.nextRunAt = new Date(Date.now() + clamped * 60_000).toISOString();
    }
  }
  saveArchive(state);
  return job;
}

export function addAutomationSource(input: {
  name: string;
  url: string;
  defaultCategory: NewsCategory;
  defaultCountry?: string;
  defaultRegion?: string;
  isOfficialAgency?: boolean;
  approveImmediately?: boolean;
}): AutomationSourceRecord {
  const name = sanitizeText(input.name, 90);
  const url = sanitizeHttpUrl(input.url);
  if (name.length < 3 || !url) {
    throw new Error('Provide a valid source name and HTTP/HTTPS RSS or Atom feed URL.');
  }
  const state = ensureArchive();
  if (state.sources.some((s) => s.url === url)) {
    throw new Error('This feed URL already exists in the sources registry.');
  }
  const dom = canonicalPublisherDomain(url);
  const src: AutomationSourceRecord = {
    id: `src-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
    name,
    url,
    domain: dom,
    type: 'rss',
    defaultCategory: DEFAULT_CATEGORIES_FOR_POLICY.includes(input.defaultCategory) ? input.defaultCategory : 'World',
    defaultCountry: sanitizeText(input.defaultCountry, 60) || 'International',
    defaultRegion: sanitizeText(input.defaultRegion, 60) || 'Worldwide',
    isOfficialAgency: Boolean(input.isOfficialAgency),
    approvalStatus: input.approveImmediately ? 'approved' : 'pending_review',
    enabled: Boolean(input.approveImmediately),
    reliabilityTier: input.isOfficialAgency ? 'tier1_official' : 'tier1_newsroom',
    discoveredFrom: 'Admin Registry',
    lastCheckedAt: null,
    lastSuccessAt: null,
    lastError: null,
    consecutiveFailures: 0,
    itemsCollected: 0,
    createdAt: new Date().toISOString(),
  };
  state.sources.unshift(src);
  saveArchive(state);
  return src;
}

export function updateAutomationSource(
  sourceId: string,
  patch: { approvalStatus?: SourceApprovalStatus; enabled?: boolean; isOfficialAgency?: boolean },
): AutomationSourceRecord | null {
  const state = ensureArchive();
  const src = state.sources.find((s) => s.id === sourceId);
  if (!src) return null;

  if (patch.approvalStatus && ['approved', 'pending_review', 'rejected'].includes(patch.approvalStatus)) {
    src.approvalStatus = patch.approvalStatus;
    if (patch.approvalStatus === 'rejected') src.enabled = false;
    if (patch.approvalStatus === 'approved' && typeof patch.enabled !== 'boolean') src.enabled = true;
  }
  if (typeof patch.enabled === 'boolean') {
    if (patch.enabled && src.approvalStatus !== 'approved') {
      throw new Error('Approve the source before enabling automatic collection.');
    }
    src.enabled = patch.enabled;
  }
  if (typeof patch.isOfficialAgency === 'boolean') {
    src.isOfficialAgency = patch.isOfficialAgency;
    src.reliabilityTier = patch.isOfficialAgency ? 'tier1_official' : 'tier1_newsroom';
  }
  saveArchive(state);
  return src;
}

export function moderateArchivedNewsItem(
  newsId: string,
  actorEmail: string,
  patch: {
    verificationStatus?: VerificationStatus;
    publishState?: PublishState;
    headline?: string;
    summary?: string;
    note?: string;
  },
): ArchivedNewsRecord | null {
  const state = ensureArchive();
  const item = state.newsArchive.find((n) => n.id === newsId);
  if (!item) return null;

  const prevStatus = item.verificationStatus;
  if (
    patch.verificationStatus &&
    ['VERIFIED', 'OFFICIAL SOURCE', 'DEVELOPING', 'UNCONFIRMED', 'DISPUTED', 'CORRECTED', 'RETRACTED'].includes(
      patch.verificationStatus,
    )
  ) {
    item.verificationStatus = patch.verificationStatus;
    if (patch.verificationStatus === 'VERIFIED' || patch.verificationStatus === 'OFFICIAL SOURCE') {
      item.verifiedAt = new Date().toISOString();
    }
    if (patch.verificationStatus === 'RETRACTED') {
      item.publishState = 'retracted';
    }
  }

  if (patch.publishState && ['published', 'held_for_review', 'rejected', 'retracted'].includes(patch.publishState)) {
    item.publishState = patch.publishState;
  }

  if (typeof patch.headline === 'string' && sanitizeText(patch.headline, 240)) {
    item.headline = sanitizeText(patch.headline, 240);
  }
  if (typeof patch.summary === 'string' && sanitizeText(patch.summary, 400)) {
    item.summary = sanitizeText(patch.summary, 400);
  }
  const cleanNote = sanitizeText(patch.note, 260);
  if (cleanNote) item.reviewNote = cleanNote;

  item.correctionHistory.unshift({
    id: `cor-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    editedBy: actorEmail,
    previousStatus: prevStatus,
    newStatus: item.verificationStatus,
    note: cleanNote || `Status updated to ${item.verificationStatus} (${item.publishState})`,
    editedAt: new Date().toISOString(),
  });

  saveArchive(state);
  return item;
}

export function updatePublishPolicies(policies: Array<Partial<CategoryPublishPolicy>>): CategoryPublishPolicy[] {
  const state = ensureArchive();
  for (const incoming of policies) {
    if (!incoming.category) continue;
    const existing = state.publishPolicies.find((p) => p.category === incoming.category);
    if (!existing) continue;
    if (typeof incoming.autoPublish === 'boolean') existing.autoPublish = incoming.autoPublish;
    if (
      incoming.minVerification &&
      ['OFFICIAL SOURCE', 'VERIFIED', 'DEVELOPING'].includes(incoming.minVerification)
    ) {
      existing.minVerification = incoming.minVerification;
    }
    if (typeof incoming.requireHumanReviewForUnconfirmed === 'boolean') {
      existing.requireHumanReviewForUnconfirmed = incoming.requireHumanReviewForUnconfirmed;
    }
  }
  saveArchive(state);
  return state.publishPolicies;
}

export function updateAnomalyStatus(
  id: string,
  status: PlatformAnomalyRecord['status'],
): PlatformAnomalyRecord | null {
  const state = ensureArchive();
  const a = state.anomalies.find((x) => x.id === id);
  if (!a || !['open', 'acknowledged', 'resolved'].includes(status)) return null;
  a.status = status;
  if (status === 'resolved') a.resolvedAt = new Date().toISOString();
  saveArchive(state);
  return a;
}

export function updateSuggestionStatus(
  id: string,
  status: PlatformSuggestionRecord['status'],
): PlatformSuggestionRecord | null {
  const state = ensureArchive();
  const s = state.suggestions.find((x) => x.id === id);
  if (!s || !['pending', 'accepted', 'dismissed'].includes(status)) return null;
  s.status = status;
  saveArchive(state);
  return s;
}
