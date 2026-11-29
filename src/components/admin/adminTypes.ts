import type {
  AdControlSettings,
  AiControlSettings,
  CmsArticleItem,
  HomepageSectionsConfig,
  MarketControlSettings,
  PublicCustomBulletin,
  PublicSiteSettings,
  ScopedAnnouncementItem,
  SeoControlSettings,
} from '../../context/SiteConfigContext';
import type { PriceAlertRule, VerificationStatus } from '../../types';

export type AdminRole = 'super_admin' | 'admin' | 'editor' | 'moderator' | 'analyst';

export type AdminPermission =
  | 'overview'
  | 'content'
  | 'news'
  | 'markets'
  | 'announcements'
  | 'users'
  | 'staff'
  | 'media'
  | 'ai'
  | 'integrations'
  | 'automation'
  | 'structure'
  | 'seo'
  | 'ads'
  | 'database'
  | 'security'
  | 'settings'
  | 'analytics'
  | 'support';

export type AdminModuleTab =
  | 'overview'
  | 'analytics'
  | 'content'
  | 'news'
  | 'markets'
  | 'announcements'
  | 'media'
  | 'users'
  | 'staff'
  | 'support'
  | 'ai'
  | 'integrations'
  | 'automation'
  | 'structure'
  | 'seo'
  | 'ads'
  | 'database'
  | 'security'
  | 'settings';

export const ALL_ADMIN_PERMISSIONS: Array<{ id: AdminPermission; label: string }> = [
  { id: 'overview', label: 'Dashboard Overview' },
  { id: 'analytics', label: 'Analytics & Reports' },
  { id: 'content', label: 'Content / Articles' },
  { id: 'news', label: 'News Bulletins' },
  { id: 'markets', label: 'Markets & Alerts' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'media', label: 'Media Library' },
  { id: 'users', label: 'Public Users' },
  { id: 'staff', label: 'Admin Staff & Roles' },
  { id: 'support', label: 'Inbox & Moderation' },
  { id: 'ai', label: 'AI Control Center' },
  { id: 'integrations', label: 'API & Integrations' },
  { id: 'automation', label: 'Automation & Verification' },
  { id: 'structure', label: 'Pages & Sections' },
  { id: 'seo', label: 'SEO Center' },
  { id: 'ads', label: 'Ads & Monetization' },
  { id: 'database', label: 'Database & Backups' },
  { id: 'security', label: 'Security & Logs' },
  { id: 'settings', label: 'Website Settings' },
];

export const ROLE_PERMISSION_DEFAULTS: Record<AdminRole, AdminPermission[]> = {
  super_admin: ALL_ADMIN_PERMISSIONS.map((p) => p.id),
  admin: [
    'overview',
    'content',
    'news',
    'markets',
    'announcements',
    'users',
    'media',
    'ai',
    'integrations',
    'automation',
    'structure',
    'seo',
    'ads',
    'settings',
    'analytics',
    'support',
  ],
  editor: ['overview', 'content', 'news', 'announcements', 'media', 'seo'],
  moderator: ['overview', 'users', 'support'],
  analyst: ['overview', 'analytics', 'integrations', 'automation', 'security'],
};

export const SECTION_METADATA: Record<
  keyof HomepageSectionsConfig,
  { label: string; desc: string }
> = {
  intelligenceModules: { label: 'Global Intelligence Modules', desc: '8 workspace hub shortcuts (AI, World Explorer, Flights, Quiz, etc.)' },
  breakingNews: { label: 'Breaking News', desc: 'Recent breaking headlines block at top of homepage' },
  trending: { label: 'Trending Around the World', desc: 'Global trending developments strip' },
  globalSnapshot: { label: "Today's Global Snapshot", desc: 'Weather, Gold, Silver, Oil, FX, S&P 500, and Lead Story KPIs' },
  localWeather: { label: 'Local Weather Widget', desc: 'Auto-detected city atmospheric conditions banner' },
  stockMarkets: { label: 'International Stock Markets', desc: 'PSX KSE-100, S&P 500, NASDAQ, FTSE, DAX, Nikkei cards' },
  goldSilverOil: { label: 'Gold, Silver & Oil Prices', desc: 'Pakistan 24K/22K bullion & energy benchmarks' },
  pakistanNews: { label: 'Latest Pakistan News', desc: 'National news section on homepage' },
  worldNews: { label: 'Latest World News', desc: 'International news section on homepage' },
  sports: { label: 'Cricket & Sports Updates', desc: 'Live cricket scorecards & sports stories' },
  emergencies: { label: 'Accident & Emergency Updates', desc: 'USGS seismic & GDACS disaster bulletins' },
  jobs: { label: 'Latest Job Opportunities', desc: 'Remote & Pakistan career portal highlights' },
  techAi: { label: 'Technology & AI News', desc: 'Tech & artificial intelligence headlines' },
  entertainment: { label: 'Celebrity & Entertainment News', desc: 'Cultural & film stories' },
  companies: { label: 'Company Reviews & Profiles', desc: 'Featured global and Pakistani company profiles' },
  articles: { label: 'Featured Articles', desc: 'Editorial guides and deep-dive explainers' },
  exploreCategories: { label: 'Explore All Categories Grid', desc: 'Bottom hub navigation cards' },
};

export interface AdminActor {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: AdminPermission[];
  sessionId?: string;
  mfaEnabled?: boolean;
}

export interface MediaAssetItem {
  id: string;
  title: string;
  altText: string;
  category: 'Banner' | 'Market Poster' | 'News Image' | 'Promotional' | 'Article Cover' | 'General';
  url: string;
  mimeType: string;
  bytes: number;
  uploadedBy: string;
  createdAt: string;
}

export interface SafePublicUserItem {
  id: string;
  name: string;
  email: string;
  role: 'user';
  status: 'active' | 'suspended';
  suspensionReason?: string;
  joinedAt: string;
  lastLoginAt: string | null;
  reportCount: number;
  submissionCount: number;
  savedCity?: string;
}

export interface SafeStaffItem {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: AdminPermission[];
  status: 'active' | 'suspended';
  mfaEnabled: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface ContactSubmissionItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  status: 'unread' | 'in_review' | 'resolved' | 'spam';
  adminNote?: string;
}

export interface ModerationReportItem {
  id: string;
  targetType: 'user' | 'article' | 'news' | 'general';
  targetId: string;
  targetLabel: string;
  reporterEmail: string;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed' | 'action_taken' | 'dismissed';
  moderationNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AdminSessionMetaItem {
  sessionId: string;
  staffId: string;
  name: string;
  email: string;
  role: AdminRole;
  issuedAt: string;
  expiresAt: string;
  lastActiveAt: string;
  userAgent: string;
  revoked: boolean;
}

export interface LoginHistoryItem {
  id: string;
  email: string;
  role: string;
  success: boolean;
  reason: string;
  userAgent: string;
  timestamp: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: AdminRole;
  module: string;
  action: string;
  target?: string;
  details?: string;
  timestamp: string;
}

export interface ProviderHealthItem {
  id: string;
  name: string;
  category: string;
  provider: string;
  endpointHint: string;
  requiresSecret?: string;
  secretConfigured?: boolean;
  enabled: boolean;
  status: 'healthy' | 'degraded' | 'error' | 'unconfigured' | 'idle';
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  lastError: string | null;
  lastLatencyMs: number | null;
  totalRequests: number;
  failedRequests: number;
  rateLimitNote: string;
}

export interface TelemetrySnapshotData {
  totalPageViews: number;
  totalApiRequests: number;
  totalErrors: number;
  uniqueVisitorsToday: number;
  aiStats: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    lastRequestAt: string | null;
    lastError: string | null;
  };
  deviceCounts: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  dailyTraffic: Array<{
    date: string;
    pageViews: number;
    uniqueVisitors: number;
    apiRequests: number;
    errors: number;
  }>;
  topPages: Array<{ path: string; views: number }>;
  topTools: Array<{ tool: string; uses: number }>;
  topMarkets: Array<{ market: string; views: number }>;
  topSearches: Array<{ query: string; count: number }>;
  providers: ProviderHealthItem[];
  systemErrors: Array<{
    id: string;
    timestamp: string;
    source: string;
    message: string;
    path?: string;
  }>;
}

export interface BackupPolicyData {
  enabled: boolean;
  frequency: 'daily' | 'weekly';
  retentionDays: number;
  maxSnapshots: number;
  encryptWhenKeyPresent: boolean;
  updatedAt: string;
}

export interface DatabaseHealthData {
  engine: string;
  status: 'healthy';
  encryptionKeyConfigured?: boolean;
  backupPolicy?: BackupPolicyData;
  tables: Array<{ name: string; records: number; bytes: number }>;
  totalBytes: number;
  lastBackupAt: string | null;
  backups: Array<{
    filename: string;
    sizeBytes: number;
    createdAt: string;
    encrypted?: boolean;
    checksumSha256?: string | null;
  }>;
  backupLogs: Array<{
    id: string;
    filename: string;
    action: 'backup' | 'restore' | 'verify';
    actorEmail: string;
    sizeBytes: number;
    checksumSha256?: string;
    encrypted?: boolean;
    createdAt: string;
  }>;
}

export interface AutomationJobItem {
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

export interface AutomationSourceItem {
  id: string;
  name: string;
  url: string;
  domain: string;
  type: 'rss' | 'atom' | 'usgs_geojson' | 'hn_api';
  defaultCategory: string;
  defaultCountry: string;
  isOfficialAgency: boolean;
  approvalStatus: 'approved' | 'pending_review' | 'rejected';
  enabled: boolean;
  reliabilityTier: string;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  consecutiveFailures: number;
  itemsCollected: number;
}

export interface AutomationNewsReviewItem {
  id: string;
  headline: string;
  summary: string;
  category: string;
  country: string;
  sourceName: string;
  sourceDomain: string;
  url: string;
  publishedAt: string;
  eventDate: string;
  verificationStatus: VerificationStatus;
  publishState: 'published' | 'held_for_review' | 'rejected' | 'retracted';
  supportingSources: Array<{ sourceName: string; domain: string; url: string }>;
  anomalyFlags: string[];
  correctionHistory: Array<{
    id: string;
    editedBy: string;
    previousStatus: VerificationStatus;
    newStatus: VerificationStatus;
    note: string;
    editedAt: string;
  }>;
  reviewNote?: string;
}

export interface AutomationDashboardData {
  jobs: AutomationJobItem[];
  jobLogs: Array<{
    id: string;
    jobId: string;
    jobName: string;
    trigger: 'scheduler' | 'manual' | 'bootstrap';
    ok: boolean;
    durationMs: number;
    summary: string;
    timestamp: string;
  }>;
  sources: AutomationSourceItem[];
  publishPolicies: Array<{
    category: string;
    autoPublish: boolean;
    minVerification: 'OFFICIAL SOURCE' | 'VERIFIED' | 'DEVELOPING';
    requireHumanReviewForUnconfirmed: boolean;
  }>;
  verificationQueue: AutomationNewsReviewItem[];
  stats: {
    totalArchivedNews: number;
    publishedCount: number;
    heldForReviewCount: number;
    verifiedCount: number;
    correctedOrRetractedCount: number;
    totalMarketSnapshots: number;
    totalBriefings: number;
    approvedSourcesCount: number;
    pendingSourcesCount: number;
    openAnomaliesCount: number;
    pendingSuggestionsCount: number;
  };
  anomalies: Array<{
    id: string;
    type: string;
    severity: 'info' | 'warning' | 'critical';
    title: string;
    details: string;
    status: 'open' | 'acknowledged' | 'resolved';
    detectedAt: string;
  }>;
  suggestions: Array<{
    id: string;
    category: string;
    title: string;
    rationale: string;
    suggestedAction: string;
    status: 'pending' | 'accepted' | 'dismissed';
    createdAt: string;
  }>;
}

export interface SystemHealthData {
  status: string;
  uptimeSeconds: number;
  memoryRssMb: number;
  heapUsedMb: number;
  nodeVersion: string;
  geminiConfigured: boolean;
  emailConfigured: boolean;
  webhookConfigured: boolean;
  envPasscodeActive: boolean;
}

export interface AdminOverviewPayload {
  ok: boolean;
  actor: AdminActor;
  settings: PublicSiteSettings;
  bulletins: PublicCustomBulletin[];
  cmsArticles: CmsArticleItem[];
  announcements: ScopedAnnouncementItem[];
  mediaAssets: MediaAssetItem[];
  marketControls: MarketControlSettings;
  aiConfig: AiControlSettings;
  seoConfig: SeoControlSettings;
  adConfig: AdControlSettings;
  contactMessages: ContactSubmissionItem[];
  moderationReports: ModerationReportItem[];
  users: SafePublicUserItem[];
  userStats: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    newUsers7d: number;
  };
  staffAccounts: SafeStaffItem[];
  loginHistory: LoginHistoryItem[];
  auditLogs: AuditLogItem[];
  activeSessions: AdminSessionMetaItem[];
  alerts: PriceAlertRule[];
  notifications: Array<{ id: string; title: string; detail: string; triggeredAt: string }>;
  lastMonitorRunAt: string | null;
  telemetry: TelemetrySnapshotData;
  database: DatabaseHealthData;
  system: SystemHealthData;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatUptime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}
