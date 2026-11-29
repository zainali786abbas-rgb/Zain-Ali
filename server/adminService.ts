import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { getMediaStorageStats, deleteUploadedMediaFile } from './mediaService.ts';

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

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [
  'overview',
  'content',
  'news',
  'markets',
  'announcements',
  'users',
  'staff',
  'media',
  'ai',
  'integrations',
  'automation',
  'structure',
  'seo',
  'ads',
  'database',
  'security',
  'settings',
  'analytics',
  'support',
];

export const ROLE_DEFAULT_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  super_admin: [...ALL_ADMIN_PERMISSIONS],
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

export interface SiteAnnouncement {
  enabled: boolean;
  text: string;
  tone: 'emerald' | 'info' | 'warning';
  linkLabel: string;
  linkUrl: string;
}

export type AnnouncementTargetSection =
  | 'homepage'
  | 'markets'
  | 'weather'
  | 'news'
  | 'sports'
  | 'jobs'
  | 'articles'
  | 'global';

export interface ScopedAnnouncement {
  id: string;
  title: string;
  message: string;
  category: string;
  targetSection: AnnouncementTargetSection;
  tone: 'emerald' | 'info' | 'warning';
  linkLabel: string;
  linkUrl: string;
  imageUrl: string;
  active: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteMaintenance {
  enabled: boolean;
  message: string;
}

export interface HomepageSectionsConfig {
  intelligenceModules: boolean;
  breakingNews: boolean;
  trending: boolean;
  globalSnapshot: boolean;
  localWeather: boolean;
  stockMarkets: boolean;
  goldSilverOil: boolean;
  pakistanNews: boolean;
  worldNews: boolean;
  sports: boolean;
  emergencies: boolean;
  jobs: boolean;
  techAi: boolean;
  entertainment: boolean;
  companies: boolean;
  articles: boolean;
  exploreCategories: boolean;
}

export const DEFAULT_SECTIONS_ORDER: Array<keyof HomepageSectionsConfig> = [
  'intelligenceModules',
  'breakingNews',
  'trending',
  'globalSnapshot',
  'localWeather',
  'stockMarkets',
  'goldSilverOil',
  'pakistanNews',
  'worldNews',
  'sports',
  'emergencies',
  'jobs',
  'techAi',
  'entertainment',
  'companies',
  'articles',
  'exploreCategories',
];

export interface SocialLinksConfig {
  facebook: string;
  twitter: string;
  youtube: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
}

export interface SiteSettings {
  siteTitle: string;
  siteTagline: string;
  siteDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  contactPhone: string;
  socialLinks: SocialLinksConfig;
  defaultLanguage: 'en' | 'ur' | 'ur-Latn';
  defaultTimezone: string;
  defaultCurrency: 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SAR';
  defaultTheme: 'dark' | 'light';
  publicVisibility: boolean;
  defaultNotificationsEnabled: boolean;
  announcement: SiteAnnouncement;
  maintenanceMode: SiteMaintenance;
  sections: HomepageSectionsConfig;
  sectionsOrder: Array<keyof HomepageSectionsConfig>;
  hiddenNavLinks: string[];
  customFooterLinks: Array<{ label: string; url: string }>;
  updatedAt: string;
}

export interface CustomBulletin {
  id: string;
  title: string;
  summary: string;
  category: string;
  country: string;
  sourceName: string;
  url: string;
  imageUrl?: string;
  isBreaking: boolean;
  featured: boolean;
  showOnHomepage: boolean;
  active: boolean;
  scheduledAt: string | null;
  publishedAt: string;
}

export interface CmsArticleRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  author: string;
  readingTime: string;
  image: string;
  imageAlt: string;
  keyTakeaways: string[];
  bodyParagraphs: string[];
  status: 'published' | 'draft' | 'scheduled';
  scheduledAt: string | null;
  featured: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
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

export interface MarketCategoryControl {
  enabled: boolean;
  posterUrl: string;
  providerPreference: 'auto' | 'yahoo_finance' | 'exchange_rate_api' | 'amis_pakistan' | 'pso_reference';
  featured: boolean;
  customNote: string;
}

export interface MarketControlSettings {
  defaultCurrency: 'USD' | 'PKR' | 'EUR' | 'GBP' | 'AED' | 'SAR';
  bullionUnit: 'tola' | 'gram' | 'oz';
  showDerivedPakistanRates: boolean;
  categoryControls: Record<string, MarketCategoryControl>;
  updatedAt: string;
}

export interface AiControlSettings {
  enabled: boolean;
  model: 'gemini-4-hydrogen' | 'gemini-2.5-flash' | 'gemini-2.5-pro';
  defaultLanguage: 'Auto' | 'English' | 'Urdu' | 'Roman Urdu';
  includeLiveContextDefault: boolean;
  maxRequestsPerMinute: number;
  enabledModes: {
    askAnything: boolean;
    summarize: boolean;
    compareCountries: boolean;
    marketExplainer: boolean;
    translate: boolean;
    shortReport: boolean;
  };
  updatedAt: string;
}

export interface SeoRouteOverride {
  title: string;
  description: string;
  keywords: string;
  noIndex: boolean;
}

export interface SeoControlSettings {
  siteDescription: string;
  keywords: string;
  defaultOgImage: string;
  googleSiteVerification: string;
  twitterHandle: string;
  indexingEnabled: boolean;
  sitemapEnabled: boolean;
  robotsDisallowPaths: string[];
  routeOverrides: Record<string, SeoRouteOverride>;
  updatedAt: string;
}

export type AdPlacementId =
  | 'homepage_mid'
  | 'article_inline'
  | 'article_sidebar'
  | 'markets_top'
  | 'news_feed';

export interface AdPlacementConfig {
  enabled: boolean;
  slotId: string;
  format: 'auto' | 'banner' | 'rectangle';
  customHeadline: string;
  customLinkUrl: string;
  customImageUrl: string;
}

export interface AdControlSettings {
  adsEnabled: boolean;
  adsensePublisherId: string;
  adLabelText: string;
  placements: Record<AdPlacementId, AdPlacementConfig>;
  updatedAt: string;
}

export interface ContactSubmissionRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  status: 'unread' | 'in_review' | 'resolved' | 'spam';
  adminNote?: string;
}

export interface ModerationReportRecord {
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

export interface PublicUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user';
  status: 'active' | 'suspended';
  suspensionReason?: string;
  joinedAt: string;
  lastLoginAt: string | null;
  reportCount: number;
  submissionCount: number;
  savedCity?: string;
}

export type SafePublicUser = Omit<PublicUserRecord, 'passwordHash'>;

export interface StaffAccountRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermission[];
  status: 'active' | 'suspended';
  mfaEnabled: boolean;
  mfaSecret: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export type SafeStaffAccount = Omit<StaffAccountRecord, 'passwordHash' | 'mfaSecret'>;

export interface AdminSessionMeta {
  sessionId: string;
  staffId: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: AdminPermission[];
  issuedAt: string;
  expiresAt: string;
  lastActiveAt: string;
  userAgent: string;
  revoked: boolean;
}

export interface AdminLoginHistoryEntry {
  id: string;
  email: string;
  role: string;
  success: boolean;
  reason: string;
  userAgent: string;
  timestamp: string;
}

export interface AdminAuditLogEntry {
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

export interface DatabaseBackupLog {
  id: string;
  filename: string;
  action: 'backup' | 'restore' | 'verify';
  actorEmail: string;
  sizeBytes: number;
  checksumSha256?: string;
  encrypted?: boolean;
  createdAt: string;
}

export interface BackupPolicySettings {
  enabled: boolean;
  frequency: 'daily' | 'weekly';
  retentionDays: number;
  maxSnapshots: number;
  encryptWhenKeyPresent: boolean;
  updatedAt: string;
}

interface AdminStoreFile {
  adminCredentialHash: string | null;
  ownerMfaEnabled: boolean;
  ownerMfaSecret: string | null;
  siteSettings: SiteSettings;
  customBulletins: CustomBulletin[];
  cmsArticles: CmsArticleRecord[];
  announcements: ScopedAnnouncement[];
  mediaAssets: MediaAssetRecord[];
  marketControls: MarketControlSettings;
  aiConfig: AiControlSettings;
  seoConfig: SeoControlSettings;
  adConfig: AdControlSettings;
  contactMessages: ContactSubmissionRecord[];
  moderationReports: ModerationReportRecord[];
  publicUsers: PublicUserRecord[];
  staffAccounts: StaffAccountRecord[];
  loginHistory: AdminLoginHistoryEntry[];
  auditLogs: AdminAuditLogEntry[];
  backupLogs: DatabaseBackupLog[];
  backupPolicy?: BackupPolicySettings;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: 'Daily Life Helper',
  siteTagline: 'Global Live Information Platform',
  siteDescription:
    'Verified international news, local weather forecasts, financial markets, bullion & crypto rates, sports scores, careers, and daily browser tools.',
  heroTitle: 'Everything You Need to Know, All in One Place.',
  heroSubtitle:
    'Verified international news, automatic local weather, global stock markets, bullion & crypto rates, cricket scores, emergency advisories, career portals, and practical everyday tools.',
  logoUrl: '',
  faviconUrl: '',
  contactEmail: 'zainali786abbas@gmail.com',
  contactPhone: '03078378871',
  socialLinks: {
    facebook: '',
    twitter: '',
    youtube: '',
    linkedin: '',
    instagram: '',
    whatsapp: '',
  },
  defaultLanguage: 'en',
  defaultTimezone: 'Asia/Karachi',
  defaultCurrency: 'PKR',
  defaultTheme: 'dark',
  publicVisibility: true,
  defaultNotificationsEnabled: true,
  announcement: {
    enabled: false,
    text: '',
    tone: 'emerald',
    linkLabel: '',
    linkUrl: '',
  },
  maintenanceMode: {
    enabled: false,
    message: 'We are currently performing scheduled updates to our live data feeds. Please check back shortly.',
  },
  sections: {
    intelligenceModules: true,
    breakingNews: true,
    trending: true,
    globalSnapshot: true,
    localWeather: true,
    stockMarkets: true,
    goldSilverOil: true,
    pakistanNews: true,
    worldNews: true,
    sports: true,
    emergencies: true,
    jobs: true,
    techAi: true,
    entertainment: true,
    companies: true,
    articles: true,
    exploreCategories: true,
  },
  sectionsOrder: [...DEFAULT_SECTIONS_ORDER],
  hiddenNavLinks: [],
  customFooterLinks: [],
  updatedAt: new Date().toISOString(),
};

const DEFAULT_MARKET_CONTROLS: MarketControlSettings = {
  defaultCurrency: 'PKR',
  bullionUnit: 'tola',
  showDerivedPakistanRates: true,
  categoryControls: {},
  updatedAt: new Date().toISOString(),
};

const DEFAULT_AI_CONFIG: AiControlSettings = {
  enabled: true,
  model: 'gemini-4-hydrogen',
  defaultLanguage: 'Auto',
  includeLiveContextDefault: true,
  maxRequestsPerMinute: 20,
  enabledModes: {
    askAnything: true,
    summarize: true,
    compareCountries: true,
    marketExplainer: true,
    translate: true,
    shortReport: true,
  },
  updatedAt: new Date().toISOString(),
};

const DEFAULT_BACKUP_POLICY: BackupPolicySettings = {
  enabled: true,
  frequency: 'daily',
  retentionDays: 30,
  maxSnapshots: 25,
  encryptWhenKeyPresent: true,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_SEO_CONFIG: SeoControlSettings = {
  siteDescription:
    'Your Everyday Information Companion — live global weather, financial markets, bullion rates, verified international news, sports, jobs, and 24 daily browser tools.',
  keywords: 'Daily Life Helper, live news, weather forecast, gold price Pakistan, PSX KSE-100, forex rates, cricket scores, daily tools',
  defaultOgImage: '',
  googleSiteVerification: '',
  twitterHandle: '',
  indexingEnabled: true,
  sitemapEnabled: true,
  robotsDisallowPaths: ['/admin', '/api/'],
  routeOverrides: {},
  updatedAt: new Date().toISOString(),
};

const DEFAULT_AD_CONFIG: AdControlSettings = {
  adsEnabled: false,
  adsensePublisherId: '',
  adLabelText: 'Advertisement',
  placements: {
    homepage_mid: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    article_inline: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    article_sidebar: { enabled: false, slotId: '', format: 'rectangle', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    markets_top: { enabled: false, slotId: '', format: 'banner', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    news_feed: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
  },
  updatedAt: new Date().toISOString(),
};

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'admin-store.json');
const BACKUPS_DIR = path.resolve(DATA_DIR, 'backups');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RUNTIME_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const activeSessions = new Map<string, AdminSessionMeta>();

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function sanitizeLinkUrl(val: unknown, maxLen = 300): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function mergeSettings(raw?: Partial<SiteSettings>): SiteSettings {
  const rawOrder = Array.isArray(raw?.sectionsOrder) ? raw.sectionsOrder : [];
  const validOrderSet = new Set<keyof HomepageSectionsConfig>(
    rawOrder.filter((k): k is keyof HomepageSectionsConfig => DEFAULT_SECTIONS_ORDER.includes(k as keyof HomepageSectionsConfig)),
  );
  for (const key of DEFAULT_SECTIONS_ORDER) validOrderSet.add(key);

  const customFooter = Array.isArray(raw?.customFooterLinks)
    ? raw.customFooterLinks
        .filter((item) => item && typeof item.label === 'string' && typeof item.url === 'string')
        .map((item) => ({
          label: sanitizeText(item.label, 50),
          url: sanitizeLinkUrl(item.url, 300),
        }))
        .filter((item) => item.label && item.url)
        .slice(0, 12)
    : [];

  return {
    siteTitle: sanitizeText(raw?.siteTitle, 80) || DEFAULT_SITE_SETTINGS.siteTitle,
    siteTagline: sanitizeText(raw?.siteTagline, 120) || DEFAULT_SITE_SETTINGS.siteTagline,
    siteDescription: sanitizeText(raw?.siteDescription, 320) || DEFAULT_SITE_SETTINGS.siteDescription,
    heroTitle: sanitizeText(raw?.heroTitle, 180) || DEFAULT_SITE_SETTINGS.heroTitle,
    heroSubtitle: sanitizeText(raw?.heroSubtitle, 420) || DEFAULT_SITE_SETTINGS.heroSubtitle,
    logoUrl: sanitizeLinkUrl(raw?.logoUrl, 300),
    faviconUrl: sanitizeLinkUrl(raw?.faviconUrl, 300),
    contactEmail: sanitizeText(raw?.contactEmail, 160) || DEFAULT_SITE_SETTINGS.contactEmail,
    contactPhone: sanitizeText(raw?.contactPhone, 40) || DEFAULT_SITE_SETTINGS.contactPhone,
    socialLinks: {
      facebook: sanitizeLinkUrl(raw?.socialLinks?.facebook, 240),
      twitter: sanitizeLinkUrl(raw?.socialLinks?.twitter, 240),
      youtube: sanitizeLinkUrl(raw?.socialLinks?.youtube, 240),
      linkedin: sanitizeLinkUrl(raw?.socialLinks?.linkedin, 240),
      instagram: sanitizeLinkUrl(raw?.socialLinks?.instagram, 240),
      whatsapp: sanitizeLinkUrl(raw?.socialLinks?.whatsapp, 240),
    },
    defaultLanguage:
      raw?.defaultLanguage === 'ur' || raw?.defaultLanguage === 'ur-Latn' ? raw.defaultLanguage : 'en',
    defaultTimezone: sanitizeText(raw?.defaultTimezone, 60) || DEFAULT_SITE_SETTINGS.defaultTimezone,
    defaultCurrency:
      raw?.defaultCurrency === 'USD' ||
      raw?.defaultCurrency === 'EUR' ||
      raw?.defaultCurrency === 'GBP' ||
      raw?.defaultCurrency === 'AED' ||
      raw?.defaultCurrency === 'SAR'
        ? raw.defaultCurrency
        : 'PKR',
    defaultTheme: raw?.defaultTheme === 'light' ? 'light' : 'dark',
    publicVisibility: raw?.publicVisibility ?? true,
    defaultNotificationsEnabled: raw?.defaultNotificationsEnabled ?? true,
    announcement: {
      enabled: Boolean(raw?.announcement?.enabled),
      text: sanitizeText(raw?.announcement?.text, 240),
      tone:
        raw?.announcement?.tone === 'info' || raw?.announcement?.tone === 'warning'
          ? raw.announcement.tone
          : 'emerald',
      linkLabel: sanitizeText(raw?.announcement?.linkLabel, 40),
      linkUrl: sanitizeLinkUrl(raw?.announcement?.linkUrl, 300),
    },
    maintenanceMode: {
      enabled: Boolean(raw?.maintenanceMode?.enabled),
      message: sanitizeText(raw?.maintenanceMode?.message, 280) || DEFAULT_SITE_SETTINGS.maintenanceMode.message,
    },
    sections: {
      intelligenceModules: raw?.sections?.intelligenceModules ?? true,
      breakingNews: raw?.sections?.breakingNews ?? true,
      trending: raw?.sections?.trending ?? true,
      globalSnapshot: raw?.sections?.globalSnapshot ?? true,
      localWeather: raw?.sections?.localWeather ?? true,
      stockMarkets: raw?.sections?.stockMarkets ?? true,
      goldSilverOil: raw?.sections?.goldSilverOil ?? true,
      pakistanNews: raw?.sections?.pakistanNews ?? true,
      worldNews: raw?.sections?.worldNews ?? true,
      sports: raw?.sections?.sports ?? true,
      emergencies: raw?.sections?.emergencies ?? true,
      jobs: raw?.sections?.jobs ?? true,
      techAi: raw?.sections?.techAi ?? true,
      entertainment: raw?.sections?.entertainment ?? true,
      companies: raw?.sections?.companies ?? true,
      articles: raw?.sections?.articles ?? true,
      exploreCategories: raw?.sections?.exploreCategories ?? true,
    },
    sectionsOrder: Array.from(validOrderSet),
    hiddenNavLinks: Array.isArray(raw?.hiddenNavLinks)
      ? raw.hiddenNavLinks.filter((p): p is string => typeof p === 'string' && p.startsWith('/') && p !== '/admin' && p !== '/privacy' && p !== '/terms' && p !== '/').slice(0, 30)
      : [],
    customFooterLinks: customFooter,
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function ensureStore(): AdminStoreFile {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid admin store path');
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const init: AdminStoreFile = {
      adminCredentialHash: null,
      ownerMfaEnabled: false,
      ownerMfaSecret: null,
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      customBulletins: [],
      cmsArticles: [],
      announcements: [],
      mediaAssets: [],
      marketControls: { ...DEFAULT_MARKET_CONTROLS },
      aiConfig: { ...DEFAULT_AI_CONFIG },
      seoConfig: { ...DEFAULT_SEO_CONFIG },
      adConfig: { ...DEFAULT_AD_CONFIG },
      contactMessages: [],
      moderationReports: [],
      publicUsers: [],
      staffAccounts: [],
      loginHistory: [],
      auditLogs: [],
      backupLogs: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(init, null, 2), 'utf8');
    return init;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<AdminStoreFile>;
    return {
      adminCredentialHash: typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
      ownerMfaEnabled: Boolean(parsed.ownerMfaEnabled),
      ownerMfaSecret: typeof parsed.ownerMfaSecret === 'string' ? parsed.ownerMfaSecret : null,
      siteSettings: mergeSettings(parsed.siteSettings),
      customBulletins: Array.isArray(parsed.customBulletins)
        ? parsed.customBulletins.map((b) => ({
            ...b,
            sourceName: b.sourceName || 'ZI Daily Life Helper Desk',
            featured: Boolean(b.featured),
            showOnHomepage: b.showOnHomepage ?? true,
            scheduledAt: b.scheduledAt ?? null,
          }))
        : [],
      cmsArticles: Array.isArray(parsed.cmsArticles) ? parsed.cmsArticles : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : [],
      marketControls: { ...DEFAULT_MARKET_CONTROLS, ...(parsed.marketControls ?? {}) },
      aiConfig: {
        ...DEFAULT_AI_CONFIG,
        ...(parsed.aiConfig ?? {}),
        enabledModes: {
          ...DEFAULT_AI_CONFIG.enabledModes,
          ...(parsed.aiConfig?.enabledModes ?? {}),
        },
      },
      seoConfig: {
        ...DEFAULT_SEO_CONFIG,
        ...(parsed.seoConfig ?? {}),
        robotsDisallowPaths: Array.isArray(parsed.seoConfig?.robotsDisallowPaths)
          ? parsed.seoConfig.robotsDisallowPaths
          : DEFAULT_SEO_CONFIG.robotsDisallowPaths,
        routeOverrides: parsed.seoConfig?.routeOverrides ?? {},
      },
      adConfig: {
        ...DEFAULT_AD_CONFIG,
        ...(parsed.adConfig ?? {}),
        placements: {
          ...DEFAULT_AD_CONFIG.placements,
          ...(parsed.adConfig?.placements ?? {}),
        },
      },
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
      moderationReports: Array.isArray(parsed.moderationReports) ? parsed.moderationReports : [],
      publicUsers: Array.isArray(parsed.publicUsers) ? parsed.publicUsers : [],
      staffAccounts: Array.isArray(parsed.staffAccounts) ? parsed.staffAccounts : [],
      loginHistory: Array.isArray(parsed.loginHistory) ? parsed.loginHistory : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      backupLogs: Array.isArray(parsed.backupLogs) ? parsed.backupLogs : [],
      backupPolicy: {
        ...DEFAULT_BACKUP_POLICY,
        ...(parsed.backupPolicy ?? {}),
      },
    };
  } catch {
    return {
      adminCredentialHash: null,
      ownerMfaEnabled: false,
      ownerMfaSecret: null,
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      customBulletins: [],
      cmsArticles: [],
      announcements: [],
      mediaAssets: [],
      marketControls: { ...DEFAULT_MARKET_CONTROLS },
      aiConfig: { ...DEFAULT_AI_CONFIG },
      seoConfig: { ...DEFAULT_SEO_CONFIG },
      adConfig: { ...DEFAULT_AD_CONFIG },
      contactMessages: [],
      moderationReports: [],
      publicUsers: [],
      staffAccounts: [],
      loginHistory: [],
      auditLogs: [],
      backupLogs: [],
    };
  }
}

function writeAtomicJsonFile(filePath: string, payload: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function saveStore(store: AdminStoreFile): void {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) return;
  writeAtomicJsonFile(STORE_PATH, store);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// RFC 6238 TOTP MFA (Pure Node Crypto, Zero External Dependencies)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function generateBase32Secret(byteLen = 20): string {
  const bytes = crypto.randomBytes(byteLen);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function decodeBase32(secret: string): Buffer {
  const cleaned = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function generateTotpAtStep(secretBase32: string, step: number): string {
  const key = decodeBase32(secretBase32);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step), 0);
  const hmac = crypto.createHmac('sha1', key).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    1_000_000;
  return String(code).padStart(6, '0');
}

function verifyTotpCode(secretBase32: string | null, code: string): boolean {
  if (!secretBase32 || !/^\d{6}$/.test(code.trim())) return false;
  const currentStep = Math.floor(Date.now() / 30_000);
  for (let delta = -1; delta <= 1; delta++) {
    const expected = generateTotpAtStep(secretBase32, currentStep + delta);
    if (verifyConstantTimeString(code.trim(), expected)) return true;
  }
  return false;
}

function recordLoginEvent(
  store: AdminStoreFile,
  entry: { email: string; role: string; success: boolean; reason: string; userAgent: string },
): void {
  store.loginHistory.unshift({
    id: `lgn-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    email: sanitizeText(entry.email, 160) || 'Owner Console',
    role: entry.role,
    success: entry.success,
    reason: sanitizeText(entry.reason, 160),
    userAgent: sanitizeText(entry.userAgent, 140),
    timestamp: new Date().toISOString(),
  });
  if (store.loginHistory.length > 200) store.loginHistory = store.loginHistory.slice(0, 200);
}

export function appendAuditLog(input: {
  actorId: string;
  actorEmail: string;
  actorRole: AdminRole;
  module: string;
  action: string;
  target?: string;
  details?: string;
}): void {
  const store = ensureStore();
  store.auditLogs.unshift({
    id: `aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    actorId: input.actorId,
    actorEmail: input.actorEmail,
    actorRole: input.actorRole,
    module: sanitizeText(input.module, 50),
    action: sanitizeText(input.action, 80),
    target: input.target ? sanitizeText(input.target, 120) : undefined,
    details: input.details ? sanitizeText(input.details, 220) : undefined,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 500) store.auditLogs = store.auditLogs.slice(0, 500);
  saveStore(store);
}

// Auth & RBAC Management
export function getAdminAuthStatus() {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const store = ensureStore();
  const envManaged = Boolean(envPass);
  const hasAnyAdmin = Boolean(store.adminCredentialHash) || store.staffAccounts.some((s) => s.role === 'super_admin');
  const needsSetup = !envManaged && !hasAnyAdmin;
  return {
    envManaged,
    needsSetup,
  };
}

export function claimInitialAdminPassword(input: {
  password: string;
  name?: string;
  email?: string;
}): { ok: boolean; error?: string; actor?: { id: string; name: string; email: string; role: AdminRole; permissions: AdminPermission[] } } {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return { ok: false, error: 'Admin passcode is managed via server environment configuration.' };
  }
  const store = ensureStore();
  const hasExisting = Boolean(store.adminCredentialHash) || store.staffAccounts.some((s) => s.role === 'super_admin');
  if (hasExisting) {
    return { ok: false, error: 'Super Admin access has already been claimed. Please sign in.' };
  }
  if (typeof input.password !== 'string' || input.password.length < 8 || input.password.length > 128) {
    return { ok: false, error: 'Please choose a Super Admin password between 8 and 128 characters.' };
  }
  const ownerEmail = sanitizeText(input.email, 160) || store.siteSettings.contactEmail || 'zainali786abbas@gmail.com';
  const ownerName = sanitizeText(input.name, 80) || 'Website Owner';
  const hash = hashPassword(input.password);

  store.adminCredentialHash = hash;
  const ownerStaff: StaffAccountRecord = {
    id: `stf-owner-${Date.now()}`,
    name: ownerName,
    email: ownerEmail.toLowerCase(),
    passwordHash: hash,
    role: 'super_admin',
    permissions: [...ALL_ADMIN_PERMISSIONS],
    status: 'active',
    mfaEnabled: false,
    mfaSecret: null,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  store.staffAccounts.unshift(ownerStaff);
  recordLoginEvent(store, {
    email: ownerStaff.email,
    role: 'super_admin',
    success: true,
    reason: 'Initial Super Admin claimed',
    userAgent: 'Initial Setup',
  });
  saveStore(store);

  return {
    ok: true,
    actor: {
      id: ownerStaff.id,
      name: ownerStaff.name,
      email: ownerStaff.email,
      role: ownerStaff.role,
      permissions: ownerStaff.permissions,
    },
  };
}

export function authenticateAdminLogin(input: {
  email?: string;
  password: string;
  totpCode?: string;
  userAgent: string;
}): {
  ok: boolean;
  requiresMfa?: boolean;
  error?: string;
  actor?: { id: string; name: string; email: string; role: AdminRole; permissions: AdminPermission[]; mfaEnabled: boolean };
} {
  const store = ensureStore();
  const password = typeof input.password === 'string' ? input.password : '';
  const emailLower = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const envPass = process.env.ADMIN_PASSCODE?.trim();

  // 1. Check staff account if email provided
  if (emailLower) {
    const staff = store.staffAccounts.find((s) => s.email.toLowerCase() === emailLower);
    if (staff) {
      if (staff.status === 'suspended') {
        recordLoginEvent(store, {
          email: emailLower,
          role: staff.role,
          success: false,
          reason: 'Account suspended',
          userAgent: input.userAgent,
        });
        saveStore(store);
        return { ok: false, error: 'This administrative account is suspended.' };
      }

      const envOverrideOk = staff.role === 'super_admin' && envPass ? verifyConstantTimeString(password, envPass) : false;
      const hashOk = verifyScryptHash(password, staff.passwordHash);
      if (!envOverrideOk && !hashOk) {
        recordLoginEvent(store, {
          email: emailLower,
          role: staff.role,
          success: false,
          reason: 'Incorrect password',
          userAgent: input.userAgent,
        });
        saveStore(store);
        return { ok: false, error: 'Invalid credentials.' };
      }

      if (staff.mfaEnabled && staff.mfaSecret) {
        if (!input.totpCode) {
          return { ok: false, requiresMfa: true, error: 'Enter your 6-digit authenticator code.' };
        }
        if (!verifyTotpCode(staff.mfaSecret, input.totpCode)) {
          recordLoginEvent(store, {
            email: emailLower,
            role: staff.role,
            success: false,
            reason: 'Invalid 2FA code',
            userAgent: input.userAgent,
          });
          saveStore(store);
          return { ok: false, requiresMfa: true, error: 'Invalid two-factor authentication code.' };
        }
      }

      staff.lastLoginAt = new Date().toISOString();
      recordLoginEvent(store, {
        email: staff.email,
        role: staff.role,
        success: true,
        reason: 'Signed in',
        userAgent: input.userAgent,
      });
      saveStore(store);
      return {
        ok: true,
        actor: {
          id: staff.id,
          name: staff.name,
          email: staff.email,
          role: staff.role,
          permissions: staff.role === 'super_admin' ? [...ALL_ADMIN_PERMISSIONS] : staff.permissions,
          mfaEnabled: staff.mfaEnabled,
        },
      };
    }
  }

  // 2. Fallback: Primary owner passcode / ADMIN_PASSCODE (when email omitted or matches owner only)
  if (envPass && verifyConstantTimeString(password, envPass)) {
    const ownerStaff = store.staffAccounts.find((s) => s.role === 'super_admin');
    const actorEmail = ownerStaff?.email || store.siteSettings.contactEmail || 'owner@dailylifehelper.local';
    if (emailLower && emailLower !== actorEmail.toLowerCase()) {
      recordLoginEvent(store, {
        email: emailLower,
        role: 'unknown',
        success: false,
        reason: 'Email does not match Super Admin account',
        userAgent: input.userAgent,
      });
      saveStore(store);
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (ownerStaff?.status === 'suspended') {
      recordLoginEvent(store, {
        email: actorEmail,
        role: 'super_admin',
        success: false,
        reason: 'Account suspended',
        userAgent: input.userAgent,
      });
      saveStore(store);
      return { ok: false, error: 'This administrative account is suspended.' };
    }
    const mfaActive = Boolean((ownerStaff?.mfaEnabled && ownerStaff.mfaSecret) || (store.ownerMfaEnabled && store.ownerMfaSecret));
    const mfaSecret = ownerStaff?.mfaEnabled && ownerStaff.mfaSecret ? ownerStaff.mfaSecret : store.ownerMfaSecret;
    if (mfaActive && mfaSecret) {
      if (!input.totpCode) return { ok: false, requiresMfa: true, error: 'Enter your 6-digit authenticator code.' };
      if (!verifyTotpCode(mfaSecret, input.totpCode)) {
        recordLoginEvent(store, {
          email: actorEmail,
          role: 'super_admin',
          success: false,
          reason: 'Invalid 2FA code',
          userAgent: input.userAgent,
        });
        saveStore(store);
        return { ok: false, requiresMfa: true, error: 'Invalid two-factor authentication code.' };
      }
    }
    if (ownerStaff) ownerStaff.lastLoginAt = new Date().toISOString();
    recordLoginEvent(store, {
      email: actorEmail,
      role: 'super_admin',
      success: true,
      reason: 'Signed in via server passcode',
      userAgent: input.userAgent,
    });
    saveStore(store);
    return {
      ok: true,
      actor: {
        id: ownerStaff?.id || 'owner-env',
        name: ownerStaff?.name || 'Super Admin',
        email: actorEmail,
        role: 'super_admin',
        permissions: [...ALL_ADMIN_PERMISSIONS],
        mfaEnabled: mfaActive,
      },
    };
  }

  // 3. Fallback: legacy single-owner scrypt hash (no email provided)
  if (!emailLower && store.adminCredentialHash && verifyScryptHash(password, store.adminCredentialHash)) {
    let ownerStaff = store.staffAccounts.find((s) => s.role === 'super_admin');
    if (!ownerStaff) {
      ownerStaff = {
        id: `stf-owner-${Date.now()}`,
        name: 'Website Owner',
        email: store.siteSettings.contactEmail || 'zainali786abbas@gmail.com',
        passwordHash: store.adminCredentialHash,
        role: 'super_admin',
        permissions: [...ALL_ADMIN_PERMISSIONS],
        status: 'active',
        mfaEnabled: store.ownerMfaEnabled,
        mfaSecret: store.ownerMfaSecret,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      store.staffAccounts.unshift(ownerStaff);
    }
    if (ownerStaff.mfaEnabled && ownerStaff.mfaSecret) {
      if (!input.totpCode) return { ok: false, requiresMfa: true, error: 'Enter your 6-digit authenticator code.' };
      if (!verifyTotpCode(ownerStaff.mfaSecret, input.totpCode)) {
        recordLoginEvent(store, {
          email: ownerStaff.email,
          role: 'super_admin',
          success: false,
          reason: 'Invalid 2FA code',
          userAgent: input.userAgent,
        });
        saveStore(store);
        return { ok: false, requiresMfa: true, error: 'Invalid two-factor authentication code.' };
      }
    }
    ownerStaff.lastLoginAt = new Date().toISOString();
    recordLoginEvent(store, {
      email: ownerStaff.email,
      role: 'super_admin',
      success: true,
      reason: 'Signed in',
      userAgent: input.userAgent,
    });
    saveStore(store);
    return {
      ok: true,
      actor: {
        id: ownerStaff.id,
        name: ownerStaff.name,
        email: ownerStaff.email,
        role: 'super_admin',
        permissions: [...ALL_ADMIN_PERMISSIONS],
        mfaEnabled: ownerStaff.mfaEnabled,
      },
    };
  }

  recordLoginEvent(store, {
    email: emailLower || 'Unknown',
    role: 'unknown',
    success: false,
    reason: 'Invalid password or unknown email',
    userAgent: input.userAgent,
  });
  saveStore(store);
  return { ok: false, error: 'Invalid email or password.' };
}

export function changeAdminPassword(
  actorId: string,
  currentPassword: string,
  newPassword: string,
): { ok: boolean; error?: string } {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const store = ensureStore();
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return { ok: false, error: 'New password must be between 8 and 128 characters.' };
  }

  const staff = store.staffAccounts.find((s) => s.id === actorId);
  if (staff) {
    if (!verifyScryptHash(currentPassword, staff.passwordHash)) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    const newHash = hashPassword(newPassword);
    staff.passwordHash = newHash;
    if (staff.role === 'super_admin' && !envPass) {
      store.adminCredentialHash = newHash;
    }
    saveStore(store);
    return { ok: true };
  }

  if (envPass) {
    return {
      ok: false,
      error: 'Root ADMIN_PASSCODE is managed in environment secrets and cannot be changed here.',
    };
  }
  if (!store.adminCredentialHash || !verifyScryptHash(currentPassword, store.adminCredentialHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  store.adminCredentialHash = hashPassword(newPassword);
  saveStore(store);
  return { ok: true };
}

export function beginMfaSetup(
  actorId: string,
  actorEmail: string,
): { secret: string; otpauthUri: string; otpauthUrl: string } {
  const secret = generateBase32Secret(20);
  const store = ensureStore();
  const staff = store.staffAccounts.find((s) => s.id === actorId);
  if (staff) {
    staff.mfaSecret = secret;
    staff.mfaEnabled = false;
    if (staff.role === 'super_admin') {
      store.ownerMfaSecret = secret;
      store.ownerMfaEnabled = false;
    }
  } else {
    store.ownerMfaSecret = secret;
    store.ownerMfaEnabled = false;
  }
  saveStore(store);
  const label = encodeURIComponent(`Daily Life Helper:${actorEmail}`);
  const issuer = encodeURIComponent('Daily Life Helper');
  const uri = `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}`;
  return {
    secret,
    otpauthUri: uri,
    otpauthUrl: uri,
  };
}

export function confirmMfaEnable(actorId: string, code: string): { ok: boolean; error?: string } {
  const store = ensureStore();
  const staff = store.staffAccounts.find((s) => s.id === actorId);
  const secret = staff ? staff.mfaSecret : store.ownerMfaSecret;
  if (!secret) {
    return { ok: false, error: 'Start 2FA setup first before verifying.' };
  }
  if (!verifyTotpCode(secret, code)) {
    return { ok: false, error: 'Verification code is invalid or expired.' };
  }
  if (staff) {
    staff.mfaEnabled = true;
    if (staff.role === 'super_admin') {
      store.ownerMfaEnabled = true;
      store.ownerMfaSecret = staff.mfaSecret;
    }
  } else {
    store.ownerMfaEnabled = true;
  }
  saveStore(store);
  return { ok: true };
}

export function disableMfa(actorId: string, currentPassword: string): { ok: boolean; error?: string } {
  const store = ensureStore();
  const staff = store.staffAccounts.find((s) => s.id === actorId);
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const envOk = Boolean(envPass && (!staff || staff.role === 'super_admin') && verifyConstantTimeString(currentPassword, envPass));
  const hashOk = staff
    ? verifyScryptHash(currentPassword, staff.passwordHash)
    : store.adminCredentialHash
      ? verifyScryptHash(currentPassword, store.adminCredentialHash)
      : false;
  if (!envOk && !hashOk) return { ok: false, error: 'Password verification failed.' };
  if (staff) {
    staff.mfaEnabled = false;
    staff.mfaSecret = null;
    if (staff.role === 'super_admin') {
      store.ownerMfaEnabled = false;
      store.ownerMfaSecret = null;
    }
  } else {
    store.ownerMfaEnabled = false;
    store.ownerMfaSecret = null;
  }
  saveStore(store);
  return { ok: true };
}

export function getActorMfaEnabled(actorId: string): boolean {
  const store = ensureStore();
  const staff = store.staffAccounts.find((s) => s.id === actorId);
  if (staff) {
    return staff.role === 'super_admin'
      ? Boolean(staff.mfaEnabled || store.ownerMfaEnabled)
      : Boolean(staff.mfaEnabled);
  }
  return Boolean(store.ownerMfaEnabled);
}

export function createAdminSessionToken(
  actor: { id: string; name: string; email: string; role: AdminRole; permissions: AdminPermission[] },
  userAgent = 'Browser',
): { token: string; sessionId: string; expiresAt: string } {
  const now = Date.now();
  const exp = now + SESSION_TTL_MS;
  const sessionId = `ses-${now}-${crypto.randomBytes(6).toString('hex')}`;
  const payloadObj = {
    sid: sessionId,
    uid: actor.id,
    role: actor.role,
    iat: now,
    exp,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', RUNTIME_SESSION_SECRET).update(payloadB64).digest('base64url');

  activeSessions.set(sessionId, {
    sessionId,
    staffId: actor.id,
    name: actor.name,
    email: actor.email,
    role: actor.role,
    permissions: actor.role === 'super_admin' ? [...ALL_ADMIN_PERMISSIONS] : actor.permissions,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(exp).toISOString(),
    lastActiveAt: new Date(now).toISOString(),
    userAgent: sanitizeText(userAgent, 120),
    revoked: false,
  });

  if (activeSessions.size > 100) {
    const nowTs = Date.now();
    for (const [k, s] of activeSessions.entries()) {
      if (s.revoked || new Date(s.expiresAt).getTime() < nowTs) activeSessions.delete(k);
    }
  }

  return {
    token: `${payloadB64}.${sig}`,
    sessionId,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminSessionToken(token?: string | null): AdminSessionMeta | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!verifyConstantTimeString(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sid?: string;
      uid?: string;
      role?: AdminRole;
      exp?: number;
    };
    if (!parsed.sid || !parsed.role || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    const meta = activeSessions.get(parsed.sid);
    if (!meta || meta.revoked) return null;
    // Sync permissions & status from store if staff account exists
    if (meta.staffId !== 'owner-env') {
      const store = ensureStore();
      const staff = store.staffAccounts.find((s) => s.id === meta.staffId);
      if (staff) {
        if (staff.status === 'suspended') return null;
        meta.role = staff.role;
        meta.permissions = staff.role === 'super_admin' ? [...ALL_ADMIN_PERMISSIONS] : staff.permissions;
      }
    }
    meta.lastActiveAt = new Date().toISOString();
    return meta;
  } catch {
    return null;
  }
}

export function hasAdminPermission(session: AdminSessionMeta, perm: AdminPermission): boolean {
  if (session.role === 'super_admin') return true;
  if (perm === 'automation' && session.permissions.includes('integrations')) return true;
  return session.permissions.includes(perm);
}

export function listActiveSessions(): AdminSessionMeta[] {
  const nowTs = Date.now();
  const list: AdminSessionMeta[] = [];
  for (const s of activeSessions.values()) {
    if (!s.revoked && new Date(s.expiresAt).getTime() > nowTs) {
      list.push({ ...s });
    }
  }
  return list.sort((a, b) => (a.lastActiveAt < b.lastActiveAt ? 1 : -1));
}

export function revokeSessionById(sessionId: string): boolean {
  const s = activeSessions.get(sessionId);
  if (!s) return false;
  s.revoked = true;
  return true;
}

// Staff Management (Super Admin only for Super Admin privileges)
export function listStaffAccounts(): SafeStaffAccount[] {
  const store = ensureStore();
  return store.staffAccounts.map(({ passwordHash: _p, mfaSecret: _m, ...safe }) => safe);
}

export function createStaffAccount(
  actorRole: AdminRole,
  input: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
    permissions?: AdminPermission[];
  },
): SafeStaffAccount {
  if (actorRole !== 'super_admin') {
    throw new Error('Only a Super Admin can create administrative accounts.');
  }
  const name = sanitizeText(input.name, 80);
  const email = sanitizeText(input.email, 160).toLowerCase();
  if (name.length < 2) throw new Error('Staff name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Valid staff email is required.');
  if (typeof input.password !== 'string' || input.password.length < 8 || input.password.length > 128) {
    throw new Error('Staff password must be between 8 and 128 characters.');
  }
  const allowedRoles: AdminRole[] = ['super_admin', 'admin', 'editor', 'moderator', 'analyst'];
  const role = allowedRoles.includes(input.role) ? input.role : 'editor';

  const store = ensureStore();
  if (store.staffAccounts.some((s) => s.email.toLowerCase() === email)) {
    throw new Error('An admin or staff account with this email already exists.');
  }

  const perms =
    role === 'super_admin'
      ? [...ALL_ADMIN_PERMISSIONS]
      : Array.isArray(input.permissions) && input.permissions.length > 0
        ? input.permissions.filter((p) => ALL_ADMIN_PERMISSIONS.includes(p))
        : [...ROLE_DEFAULT_PERMISSIONS[role]];

  const rec: StaffAccountRecord = {
    id: `stf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name,
    email,
    passwordHash: hashPassword(input.password),
    role,
    permissions: perms,
    status: 'active',
    mfaEnabled: false,
    mfaSecret: null,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };
  store.staffAccounts.push(rec);
  saveStore(store);
  const { passwordHash: _p, mfaSecret: _m, ...safe } = rec;
  return safe;
}

export function updateStaffAccount(
  actorId: string,
  actorRole: AdminRole,
  targetId: string,
  patch: { role?: AdminRole; permissions?: AdminPermission[]; status?: 'active' | 'suspended' },
): SafeStaffAccount | null {
  if (actorRole !== 'super_admin') {
    throw new Error('Only a Super Admin can modify administrative roles or permissions.');
  }
  const store = ensureStore();
  const target = store.staffAccounts.find((s) => s.id === targetId);
  if (!target) return null;

  if (target.id === actorId && patch.status === 'suspended') {
    throw new Error('You cannot suspend your own active Super Admin account.');
  }
  if (target.id === actorId && patch.role && patch.role !== 'super_admin') {
    throw new Error('You cannot demote your own Super Admin account.');
  }

  if (patch.role && ['super_admin', 'admin', 'editor', 'moderator', 'analyst'].includes(patch.role)) {
    target.role = patch.role;
    if (patch.role === 'super_admin') {
      target.permissions = [...ALL_ADMIN_PERMISSIONS];
    } else if (!patch.permissions) {
      target.permissions = [...ROLE_DEFAULT_PERMISSIONS[patch.role]];
    }
  }
  if (Array.isArray(patch.permissions) && target.role !== 'super_admin') {
    target.permissions = patch.permissions.filter((p) => ALL_ADMIN_PERMISSIONS.includes(p));
  }
  if (patch.status === 'active' || patch.status === 'suspended') {
    target.status = patch.status;
    if (patch.status === 'suspended') {
      for (const s of activeSessions.values()) {
        if (s.staffId === target.id) s.revoked = true;
      }
    }
  }
  saveStore(store);
  const { passwordHash: _p, mfaSecret: _m, ...safe } = target;
  return safe;
}

export function deleteStaffAccount(actorId: string, actorRole: AdminRole, targetId: string): boolean {
  if (actorRole !== 'super_admin') {
    throw new Error('Only a Super Admin can remove staff accounts.');
  }
  if (actorId === targetId) {
    throw new Error('You cannot delete your own active Super Admin account.');
  }
  const store = ensureStore();
  const before = store.staffAccounts.length;
  store.staffAccounts = store.staffAccounts.filter((s) => s.id !== targetId);
  for (const s of activeSessions.values()) {
    if (s.staffId === targetId) s.revoked = true;
  }
  saveStore(store);
  return store.staffAccounts.length < before;
}

// Public Member User Accounts & Authentication (Never allows admin role registration!)
export function registerPublicUser(input: {
  name: string;
  email: string;
  password: string;
  savedCity?: string;
}): { ok: boolean; user?: SafePublicUser; error?: string } {
  const name = sanitizeText(input.name, 80);
  const email = sanitizeText(input.email, 160).toLowerCase();
  if (name.length < 2) return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (typeof input.password !== 'string' || input.password.length < 6 || input.password.length > 128) {
    return { ok: false, error: 'Password must be between 6 and 128 characters.' };
  }

  const store = ensureStore();
  if (store.publicUsers.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const user: PublicUserRecord = {
    id: `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name,
    email,
    passwordHash: hashPassword(input.password),
    role: 'user',
    status: 'active',
    joinedAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    reportCount: 0,
    submissionCount: 0,
    savedCity: input.savedCity ? sanitizeText(input.savedCity, 60) : undefined,
  };
  store.publicUsers.unshift(user);
  saveStore(store);
  const { passwordHash: _p, ...safe } = user;
  return { ok: true, user: safe };
}

export function authenticatePublicUser(emailRaw: string, password: string): {
  ok: boolean;
  user?: SafePublicUser;
  token?: string;
  error?: string;
} {
  const email = sanitizeText(emailRaw, 160).toLowerCase();
  const store = ensureStore();
  const user = store.publicUsers.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyScryptHash(password, user.passwordHash)) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  if (user.status === 'suspended') {
    return {
      ok: false,
      error: user.suspensionReason
        ? `Account suspended: ${user.suspensionReason}`
        : 'This account has been suspended by moderation.',
    };
  }
  user.lastLoginAt = new Date().toISOString();
  saveStore(store);

  const exp = Date.now() + SESSION_TTL_MS;
  const payloadB64 = Buffer.from(JSON.stringify({ uid: user.id, role: 'user', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', RUNTIME_SESSION_SECRET).update(payloadB64).digest('base64url');
  const { passwordHash: _p, ...safe } = user;
  return { ok: true, user: safe, token: `${payloadB64}.${sig}` };
}

export function verifyPublicUserToken(token?: string | null): SafePublicUser | null {
  if (!token || typeof token !== 'string') return null;
  const idx = token.indexOf('.');
  if (idx <= 0) return null;
  const payloadB64 = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expectedSig = crypto.createHmac('sha256', RUNTIME_SESSION_SECRET).update(payloadB64).digest('base64url');
  if (!verifyConstantTimeString(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      uid?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'user' || !parsed.uid || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    const store = ensureStore();
    const user = store.publicUsers.find((u) => u.id === parsed.uid);
    if (!user || user.status === 'suspended') return null;
    const { passwordHash: _p, ...safe } = user;
    return safe;
  } catch {
    return null;
  }
}

export function listPublicUsers(): SafePublicUser[] {
  const store = ensureStore();
  return store.publicUsers.map(({ passwordHash: _p, ...safe }) => safe);
}

export function updatePublicUserStatus(
  userId: string,
  status: 'active' | 'suspended',
  reason?: string,
): SafePublicUser | null {
  const store = ensureStore();
  const user = store.publicUsers.find((u) => u.id === userId);
  if (!user) return null;
  user.status = status;
  user.suspensionReason = status === 'suspended' ? sanitizeText(reason, 200) || 'Policy violation' : undefined;
  saveStore(store);
  const { passwordHash: _p, ...safe } = user;
  return safe;
}

// Public Config Snapshot (Safe non-secret data reflected live on public pages)
function isItemPublishedNow(active: boolean, startsAt: string | null, expiresAt: string | null): boolean {
  if (!active) return false;
  const now = Date.now();
  if (startsAt) {
    const s = new Date(startsAt).getTime();
    if (!Number.isNaN(s) && now < s) return false;
  }
  if (expiresAt) {
    const e = new Date(expiresAt).getTime();
    if (!Number.isNaN(e) && now > e) return false;
  }
  return true;
}

export function getPublicSiteConfig() {
  const store = ensureStore();
  const now = Date.now();

  const activeBulletins = store.customBulletins.filter((b) => {
    if (!b.active) return false;
    if (b.scheduledAt) {
      const t = new Date(b.scheduledAt).getTime();
      if (!Number.isNaN(t) && now < t) return false;
    }
    return true;
  });

  const activeAnnouncements = store.announcements.filter((a) =>
    isItemPublishedNow(a.active, a.startsAt, a.expiresAt),
  );

  const publishedCmsArticles = store.cmsArticles.filter((art) => {
    if (art.deletedAt) return false;
    if (art.status === 'published') return true;
    if (art.status === 'scheduled' && art.scheduledAt) {
      const t = new Date(art.scheduledAt).getTime();
      return !Number.isNaN(t) && now >= t;
    }
    return false;
  });

  return {
    settings: store.siteSettings,
    bulletins: activeBulletins,
    announcements: activeAnnouncements,
    cmsArticles: publishedCmsArticles,
    marketControls: store.marketControls,
    aiConfig: store.aiConfig,
    seoConfig: store.seoConfig,
    adConfig: store.adConfig,
  };
}

export function getAdminFullState() {
  const store = ensureStore();
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  return {
    settings: store.siteSettings,
    bulletins: store.customBulletins,
    cmsArticles: store.cmsArticles,
    announcements: store.announcements,
    mediaAssets: store.mediaAssets,
    marketControls: store.marketControls,
    aiConfig: store.aiConfig,
    seoConfig: store.seoConfig,
    adConfig: store.adConfig,
    contactMessages: store.contactMessages,
    moderationReports: store.moderationReports,
    users: store.publicUsers.map(({ passwordHash: _p, ...safe }) => safe),
    userStats: {
      totalUsers: store.publicUsers.length,
      activeUsers: store.publicUsers.filter((u) => u.status === 'active').length,
      suspendedUsers: store.publicUsers.filter((u) => u.status === 'suspended').length,
      newUsers7d: store.publicUsers.filter((u) => new Date(u.joinedAt).getTime() >= sevenDaysAgo).length,
    },
    staffAccounts: listStaffAccounts(),
    loginHistory: store.loginHistory.slice(0, 80),
    auditLogs: store.auditLogs.slice(0, 120),
    activeSessions: listActiveSessions(),
    backupLogs: store.backupLogs.slice(0, 30),
  };
}

// Settings Mutations
export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const store = ensureStore();
  const current = store.siteSettings;
  const next = mergeSettings({
    ...current,
    ...patch,
    socialLinks: {
      ...current.socialLinks,
      ...(patch.socialLinks ?? {}),
    },
    announcement: {
      ...current.announcement,
      ...(patch.announcement ?? {}),
    },
    maintenanceMode: {
      ...current.maintenanceMode,
      ...(patch.maintenanceMode ?? {}),
    },
    sections: {
      ...current.sections,
      ...(patch.sections ?? {}),
    },
    updatedAt: new Date().toISOString(),
  });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(next.contactEmail)) {
    throw new Error('Please enter a valid contact email address.');
  }

  store.siteSettings = next;
  saveStore(store);
  return next;
}

export function resetSiteSettings(): SiteSettings {
  const store = ensureStore();
  store.siteSettings = { ...DEFAULT_SITE_SETTINGS, updatedAt: new Date().toISOString() };
  saveStore(store);
  return store.siteSettings;
}

// CMS Articles CRUD (Create, Edit, Publish/Unpublish, Schedule, Soft Delete, Restore)
export function createCmsArticle(input: {
  title: string;
  summary: string;
  category: string;
  tags?: string[];
  author?: string;
  readingTime?: string;
  image?: string;
  imageAlt?: string;
  keyTakeaways?: string[];
  bodyParagraphs: string[];
  status?: 'published' | 'draft' | 'scheduled';
  scheduledAt?: string | null;
  featured?: boolean;
}): CmsArticleRecord {
  const title = sanitizeText(input.title, 180);
  const summary = sanitizeText(input.summary, 420);
  if (title.length < 4) throw new Error('Article title must be at least 4 characters.');
  if (summary.length < 15) throw new Error('Article summary must be at least 15 characters.');

  const paragraphs = Array.isArray(input.bodyParagraphs)
    ? input.bodyParagraphs.map((p) => sanitizeText(p, 4000)).filter(Boolean)
    : [];
  if (paragraphs.length === 0) throw new Error('Article content requires at least one paragraph.');

  const store = ensureStore();
  const baseSlug = slugifyTitle(title) || `article-${Date.now()}`;
  let slug = baseSlug;
  let idx = 2;
  while (store.cmsArticles.some((a) => a.slug === slug)) {
    slug = `${baseSlug}-${idx++}`;
  }

  const now = new Date().toISOString();
  const status = input.status === 'draft' || input.status === 'scheduled' ? input.status : 'published';
  const rec: CmsArticleRecord = {
    id: `art-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    slug,
    title,
    summary,
    category: sanitizeText(input.category, 60) || 'General Guides',
    tags: Array.isArray(input.tags)
      ? input.tags.map((t) => sanitizeText(t, 40)).filter(Boolean).slice(0, 12)
      : [],
    author: sanitizeText(input.author, 80) || 'ZI Editorial Desk',
    readingTime: sanitizeText(input.readingTime, 30) || '4 min read',
    image: sanitizeLinkUrl(input.image, 300) || '/src/assets/images/hero_global_hub_1795780654277.jpg',
    imageAlt: sanitizeText(input.imageAlt, 160) || title,
    keyTakeaways: Array.isArray(input.keyTakeaways)
      ? input.keyTakeaways.map((k) => sanitizeText(k, 220)).filter(Boolean).slice(0, 8)
      : [],
    bodyParagraphs: paragraphs,
    status,
    scheduledAt: status === 'scheduled' && input.scheduledAt ? input.scheduledAt : null,
    featured: Boolean(input.featured),
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  store.cmsArticles.unshift(rec);
  saveStore(store);
  return rec;
}

export function updateCmsArticle(
  id: string,
  patch: Partial<CmsArticleRecord> & { restore?: boolean },
): CmsArticleRecord | null {
  const store = ensureStore();
  const art = store.cmsArticles.find((a) => a.id === id);
  if (!art) return null;

  if (patch.restore) art.deletedAt = null;
  if (typeof patch.title === 'string' && sanitizeText(patch.title, 180).length >= 4) {
    art.title = sanitizeText(patch.title, 180);
  }
  if (typeof patch.summary === 'string' && sanitizeText(patch.summary, 420).length >= 10) {
    art.summary = sanitizeText(patch.summary, 420);
  }
  if (typeof patch.category === 'string') art.category = sanitizeText(patch.category, 60) || art.category;
  if (Array.isArray(patch.tags)) {
    art.tags = patch.tags.map((t) => sanitizeText(t, 40)).filter(Boolean).slice(0, 12);
  }
  if (typeof patch.author === 'string') art.author = sanitizeText(patch.author, 80) || art.author;
  if (typeof patch.readingTime === 'string') art.readingTime = sanitizeText(patch.readingTime, 30) || art.readingTime;
  if (typeof patch.image === 'string') {
    const cleanImg = sanitizeLinkUrl(patch.image, 300);
    if (cleanImg) art.image = cleanImg;
  }
  if (typeof patch.imageAlt === 'string') art.imageAlt = sanitizeText(patch.imageAlt, 160) || art.imageAlt;
  if (Array.isArray(patch.keyTakeaways)) {
    art.keyTakeaways = patch.keyTakeaways.map((k) => sanitizeText(k, 220)).filter(Boolean).slice(0, 8);
  }
  if (Array.isArray(patch.bodyParagraphs)) {
    const cleaned = patch.bodyParagraphs.map((p) => sanitizeText(p, 4000)).filter(Boolean);
    if (cleaned.length > 0) art.bodyParagraphs = cleaned;
  }
  if (patch.status === 'published' || patch.status === 'draft' || patch.status === 'scheduled') {
    art.status = patch.status;
  }
  if (patch.scheduledAt !== undefined) art.scheduledAt = patch.scheduledAt;
  if (typeof patch.featured === 'boolean') art.featured = patch.featured;
  art.updatedAt = new Date().toISOString();
  saveStore(store);
  return art;
}

export function deleteCmsArticle(id: string, permanent = false): boolean {
  const store = ensureStore();
  if (permanent) {
    const before = store.cmsArticles.length;
    store.cmsArticles = store.cmsArticles.filter((a) => a.id !== id);
    saveStore(store);
    return store.cmsArticles.length < before;
  }
  const art = store.cmsArticles.find((a) => a.id === id);
  if (!art) return false;
  art.deletedAt = new Date().toISOString();
  art.updatedAt = new Date().toISOString();
  saveStore(store);
  return true;
}

// Custom News Bulletins CRUD
export function createCustomBulletin(input: {
  title: string;
  summary: string;
  category: string;
  country: string;
  sourceName?: string;
  url?: string;
  imageUrl?: string;
  isBreaking?: boolean;
  featured?: boolean;
  showOnHomepage?: boolean;
  active?: boolean;
  scheduledAt?: string | null;
}): CustomBulletin {
  const title = sanitizeText(input.title, 180);
  const summary = sanitizeText(input.summary, 500);
  const category = sanitizeText(input.category, 60) || 'Breaking';
  const country = sanitizeText(input.country, 60) || 'Global';
  const sourceName = sanitizeText(input.sourceName, 80) || 'ZI Daily Life Helper Desk';
  const url = sanitizeLinkUrl(input.url, 300) || '/news';
  const imageUrl = sanitizeLinkUrl(input.imageUrl, 300);

  if (title.length < 4) throw new Error('Bulletin headline must be at least 4 characters.');
  if (summary.length < 10) throw new Error('Bulletin summary must be at least 10 characters.');

  const store = ensureStore();
  const item: CustomBulletin = {
    id: `adm-blt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title,
    summary,
    category,
    country,
    sourceName,
    url,
    imageUrl: imageUrl || undefined,
    isBreaking: Boolean(input.isBreaking),
    featured: Boolean(input.featured),
    showOnHomepage: input.showOnHomepage ?? true,
    active: input.active ?? true,
    scheduledAt: input.scheduledAt || null,
    publishedAt: new Date().toISOString(),
  };
  store.customBulletins.unshift(item);
  if (store.customBulletins.length > 80) store.customBulletins = store.customBulletins.slice(0, 80);
  saveStore(store);
  return item;
}

export function updateCustomBulletin(
  id: string,
  patch: Partial<CustomBulletin>,
): CustomBulletin | null {
  const store = ensureStore();
  const target = store.customBulletins.find((b) => b.id === id);
  if (!target) return null;
  if (typeof patch.active === 'boolean') target.active = patch.active;
  if (typeof patch.isBreaking === 'boolean') target.isBreaking = patch.isBreaking;
  if (typeof patch.featured === 'boolean') target.featured = patch.featured;
  if (typeof patch.showOnHomepage === 'boolean') target.showOnHomepage = patch.showOnHomepage;
  if (typeof patch.title === 'string' && sanitizeText(patch.title, 180).length >= 4) {
    target.title = sanitizeText(patch.title, 180);
  }
  if (typeof patch.summary === 'string' && sanitizeText(patch.summary, 500).length >= 10) {
    target.summary = sanitizeText(patch.summary, 500);
  }
  if (typeof patch.category === 'string') target.category = sanitizeText(patch.category, 60) || target.category;
  if (typeof patch.country === 'string') target.country = sanitizeText(patch.country, 60) || target.country;
  if (typeof patch.sourceName === 'string') target.sourceName = sanitizeText(patch.sourceName, 80) || target.sourceName;
  if (typeof patch.url === 'string') target.url = sanitizeLinkUrl(patch.url, 300) || target.url;
  if (typeof patch.imageUrl === 'string') target.imageUrl = sanitizeLinkUrl(patch.imageUrl, 300) || undefined;
  if (patch.scheduledAt !== undefined) target.scheduledAt = patch.scheduledAt;
  saveStore(store);
  return target;
}

export function deleteCustomBulletin(id: string): boolean {
  const store = ensureStore();
  const before = store.customBulletins.length;
  store.customBulletins = store.customBulletins.filter((b) => b.id !== id);
  saveStore(store);
  return store.customBulletins.length < before;
}

// Scoped Announcements CRUD
export function createScopedAnnouncement(input: {
  title: string;
  message: string;
  category?: string;
  targetSection: AnnouncementTargetSection;
  tone?: 'emerald' | 'info' | 'warning';
  linkLabel?: string;
  linkUrl?: string;
  imageUrl?: string;
  active?: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
}): ScopedAnnouncement {
  const title = sanitizeText(input.title, 120);
  const message = sanitizeText(input.message, 320);
  if (title.length < 3) throw new Error('Announcement title must be at least 3 characters.');
  if (message.length < 5) throw new Error('Announcement message must be at least 5 characters.');

  const validSections: AnnouncementTargetSection[] = [
    'homepage',
    'markets',
    'weather',
    'news',
    'sports',
    'jobs',
    'articles',
    'global',
  ];
  const targetSection = validSections.includes(input.targetSection) ? input.targetSection : 'homepage';
  const now = new Date().toISOString();

  const store = ensureStore();
  const rec: ScopedAnnouncement = {
    id: `ann-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title,
    message,
    category: sanitizeText(input.category, 50) || 'Platform Notice',
    targetSection,
    tone: input.tone === 'info' || input.tone === 'warning' ? input.tone : 'emerald',
    linkLabel: sanitizeText(input.linkLabel, 40),
    linkUrl: sanitizeLinkUrl(input.linkUrl, 300),
    imageUrl: sanitizeLinkUrl(input.imageUrl, 300),
    active: input.active ?? true,
    startsAt: input.startsAt || null,
    expiresAt: input.expiresAt || null,
    createdAt: now,
    updatedAt: now,
  };
  store.announcements.unshift(rec);
  saveStore(store);
  return rec;
}

export function updateScopedAnnouncement(id: string, patch: Partial<ScopedAnnouncement>): ScopedAnnouncement | null {
  const store = ensureStore();
  const ann = store.announcements.find((a) => a.id === id);
  if (!ann) return null;
  if (typeof patch.title === 'string' && sanitizeText(patch.title, 120).length >= 3) {
    ann.title = sanitizeText(patch.title, 120);
  }
  if (typeof patch.message === 'string' && sanitizeText(patch.message, 320).length >= 5) {
    ann.message = sanitizeText(patch.message, 320);
  }
  if (typeof patch.category === 'string') ann.category = sanitizeText(patch.category, 50) || ann.category;
  if (
    patch.targetSection &&
    ['homepage', 'markets', 'weather', 'news', 'sports', 'jobs', 'articles', 'global'].includes(patch.targetSection)
  ) {
    ann.targetSection = patch.targetSection;
  }
  if (patch.tone === 'emerald' || patch.tone === 'info' || patch.tone === 'warning') ann.tone = patch.tone;
  if (typeof patch.linkLabel === 'string') ann.linkLabel = sanitizeText(patch.linkLabel, 40);
  if (typeof patch.linkUrl === 'string') ann.linkUrl = sanitizeLinkUrl(patch.linkUrl, 300);
  if (typeof patch.imageUrl === 'string') ann.imageUrl = sanitizeLinkUrl(patch.imageUrl, 300);
  if (typeof patch.active === 'boolean') ann.active = patch.active;
  if (patch.startsAt !== undefined) ann.startsAt = patch.startsAt;
  if (patch.expiresAt !== undefined) ann.expiresAt = patch.expiresAt;
  ann.updatedAt = new Date().toISOString();
  saveStore(store);
  return ann;
}

export function deleteScopedAnnouncement(id: string): boolean {
  const store = ensureStore();
  const before = store.announcements.length;
  store.announcements = store.announcements.filter((a) => a.id !== id);
  saveStore(store);
  return store.announcements.length < before;
}

// Media Library CRUD
export function addMediaAsset(input: {
  title: string;
  altText: string;
  category: MediaAssetRecord['category'];
  url: string;
  mimeType: string;
  bytes: number;
  uploadedBy: string;
}): MediaAssetRecord {
  const store = ensureStore();
  const rec: MediaAssetRecord = {
    id: `med-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: sanitizeText(input.title, 120) || 'Uploaded Image',
    altText: sanitizeText(input.altText, 180) || 'Platform media asset',
    category: input.category || 'General',
    url: input.url,
    mimeType: input.mimeType,
    bytes: input.bytes,
    uploadedBy: sanitizeText(input.uploadedBy, 120),
    createdAt: new Date().toISOString(),
  };
  store.mediaAssets.unshift(rec);
  saveStore(store);
  return rec;
}

export function updateMediaAsset(
  id: string,
  patch: { title?: string; altText?: string; category?: MediaAssetRecord['category']; url?: string; mimeType?: string; bytes?: number },
): MediaAssetRecord | null {
  const store = ensureStore();
  const item = store.mediaAssets.find((m) => m.id === id);
  if (!item) return null;
  if (typeof patch.title === 'string') item.title = sanitizeText(patch.title, 120) || item.title;
  if (typeof patch.altText === 'string') item.altText = sanitizeText(patch.altText, 180);
  if (patch.category) item.category = patch.category;
  if (patch.url) {
    if (item.url !== patch.url) deleteUploadedMediaFile(item.url);
    item.url = patch.url;
  }
  if (patch.mimeType) item.mimeType = patch.mimeType;
  if (typeof patch.bytes === 'number') item.bytes = patch.bytes;
  saveStore(store);
  return item;
}

export function deleteMediaAsset(id: string): boolean {
  const store = ensureStore();
  const item = store.mediaAssets.find((m) => m.id === id);
  if (!item) return false;
  deleteUploadedMediaFile(item.url);
  store.mediaAssets = store.mediaAssets.filter((m) => m.id !== id);
  saveStore(store);
  return true;
}

// Market Controls, AI Config, SEO Config, Ad Config
export function updateMarketControls(patch: Partial<MarketControlSettings>): MarketControlSettings {
  const store = ensureStore();
  const nextControls: Record<string, MarketCategoryControl> = { ...store.marketControls.categoryControls };
  if (patch.categoryControls && typeof patch.categoryControls === 'object') {
    for (const [slug, cfg] of Object.entries(patch.categoryControls)) {
      const safeSlug = sanitizeText(slug, 60);
      if (!safeSlug || !cfg) continue;
      nextControls[safeSlug] = {
        enabled: cfg.enabled ?? true,
        posterUrl: sanitizeLinkUrl(cfg.posterUrl, 300),
        providerPreference:
          cfg.providerPreference === 'yahoo_finance' ||
          cfg.providerPreference === 'exchange_rate_api' ||
          cfg.providerPreference === 'amis_pakistan' ||
          cfg.providerPreference === 'pso_reference'
            ? cfg.providerPreference
            : 'auto',
        featured: Boolean(cfg.featured),
        customNote: sanitizeText(cfg.customNote, 240),
      };
    }
  }
  store.marketControls = {
    defaultCurrency:
      patch.defaultCurrency && ['USD', 'PKR', 'EUR', 'GBP', 'AED', 'SAR'].includes(patch.defaultCurrency)
        ? patch.defaultCurrency
        : store.marketControls.defaultCurrency,
    bullionUnit:
      patch.bullionUnit && ['tola', 'gram', 'oz'].includes(patch.bullionUnit)
        ? patch.bullionUnit
        : store.marketControls.bullionUnit,
    showDerivedPakistanRates: patch.showDerivedPakistanRates ?? store.marketControls.showDerivedPakistanRates,
    categoryControls: nextControls,
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  return store.marketControls;
}

export function getAiControlSettings(): AiControlSettings {
  return ensureStore().aiConfig;
}

export function updateAiControlSettings(patch: Partial<AiControlSettings>): AiControlSettings {
  const store = ensureStore();
  const validModels = ['gemini-4-hydrogen', 'gemini-2.5-flash', 'gemini-2.5-pro'] as const;
  store.aiConfig = {
    enabled: patch.enabled ?? store.aiConfig.enabled,
    model:
      patch.model && validModels.includes(patch.model) ? patch.model : store.aiConfig.model,
    defaultLanguage:
      patch.defaultLanguage && ['Auto', 'English', 'Urdu', 'Roman Urdu'].includes(patch.defaultLanguage)
        ? patch.defaultLanguage
        : store.aiConfig.defaultLanguage,
    includeLiveContextDefault: patch.includeLiveContextDefault ?? store.aiConfig.includeLiveContextDefault,
    maxRequestsPerMinute:
      typeof patch.maxRequestsPerMinute === 'number' && patch.maxRequestsPerMinute >= 1 && patch.maxRequestsPerMinute <= 120
        ? Math.round(patch.maxRequestsPerMinute)
        : store.aiConfig.maxRequestsPerMinute,
    enabledModes: {
      ...store.aiConfig.enabledModes,
      ...(patch.enabledModes ?? {}),
    },
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  return store.aiConfig;
}

export function getSeoControlSettings(): SeoControlSettings {
  return ensureStore().seoConfig;
}

export function updateSeoControlSettings(patch: Partial<SeoControlSettings>): SeoControlSettings {
  const store = ensureStore();
  const overrides: Record<string, SeoRouteOverride> = { ...store.seoConfig.routeOverrides };
  if (patch.routeOverrides && typeof patch.routeOverrides === 'object') {
    for (const [routePath, val] of Object.entries(patch.routeOverrides)) {
      if (!routePath.startsWith('/')) continue;
      if (!val) {
        delete overrides[routePath];
        continue;
      }
      overrides[routePath.slice(0, 80)] = {
        title: sanitizeText(val.title, 120),
        description: sanitizeText(val.description, 260),
        keywords: sanitizeText(val.keywords, 200),
        noIndex: Boolean(val.noIndex),
      };
    }
  }
  store.seoConfig = {
    siteDescription: sanitizeText(patch.siteDescription, 320) || store.seoConfig.siteDescription,
    keywords: sanitizeText(patch.keywords, 300),
    defaultOgImage: sanitizeLinkUrl(patch.defaultOgImage, 300),
    googleSiteVerification: sanitizeText(patch.googleSiteVerification, 120),
    twitterHandle: sanitizeText(patch.twitterHandle, 60),
    indexingEnabled: patch.indexingEnabled ?? store.seoConfig.indexingEnabled,
    sitemapEnabled: patch.sitemapEnabled ?? store.seoConfig.sitemapEnabled,
    robotsDisallowPaths: Array.isArray(patch.robotsDisallowPaths)
      ? patch.robotsDisallowPaths.map((p) => sanitizeText(p, 80)).filter((p) => p.startsWith('/')).slice(0, 30)
      : store.seoConfig.robotsDisallowPaths,
    routeOverrides: overrides,
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  return store.seoConfig;
}

export function updateAdControlSettings(patch: Partial<AdControlSettings>): AdControlSettings {
  const store = ensureStore();
  const nextPlacements = { ...store.adConfig.placements };
  if (patch.placements && typeof patch.placements === 'object') {
    for (const slotKey of ['homepage_mid', 'article_inline', 'article_sidebar', 'markets_top', 'news_feed'] as AdPlacementId[]) {
      const cfg = patch.placements[slotKey];
      if (!cfg) continue;
      nextPlacements[slotKey] = {
        enabled: Boolean(cfg.enabled),
        slotId: sanitizeText(cfg.slotId, 40).replace(/[^a-zA-Z0-9_-]/g, ''),
        format: cfg.format === 'banner' || cfg.format === 'rectangle' ? cfg.format : 'auto',
        customHeadline: sanitizeText(cfg.customHeadline, 120),
        customLinkUrl: sanitizeLinkUrl(cfg.customLinkUrl, 300),
        customImageUrl: sanitizeLinkUrl(cfg.customImageUrl, 300),
      };
    }
  }
  const pubId = typeof patch.adsensePublisherId === 'string'
    ? sanitizeText(patch.adsensePublisherId, 40).replace(/[^a-zA-Z0-9-]/g, '')
    : store.adConfig.adsensePublisherId;

  store.adConfig = {
    adsEnabled: patch.adsEnabled ?? store.adConfig.adsEnabled,
    adsensePublisherId: pubId,
    adLabelText: sanitizeText(patch.adLabelText, 40) || 'Advertisement',
    placements: nextPlacements,
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  return store.adConfig;
}

// Contact & Moderation Reports
export function addContactMessage(record: {
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
}): ContactSubmissionRecord {
  const store = ensureStore();
  const entry: ContactSubmissionRecord = {
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: sanitizeText(record.name, 100),
    email: sanitizeText(record.email, 160),
    subject: sanitizeText(record.subject, 160),
    message: sanitizeText(record.message, 3000),
    receivedAt: record.receivedAt,
    status: 'unread',
  };
  store.contactMessages.unshift(entry);
  if (store.contactMessages.length > 250) store.contactMessages = store.contactMessages.slice(0, 250);
  saveStore(store);
  return entry;
}

export function updateContactMessageStatus(
  id: string,
  status: ContactSubmissionRecord['status'],
  adminNote?: string,
): ContactSubmissionRecord | null {
  const store = ensureStore();
  const target = store.contactMessages.find((m) => m.id === id);
  if (!target) return null;
  if (['unread', 'in_review', 'resolved', 'spam'].includes(status)) {
    target.status = status;
  }
  if (typeof adminNote === 'string') target.adminNote = sanitizeText(adminNote, 300);
  saveStore(store);
  return target;
}

export function deleteContactMessage(id: string): boolean {
  const store = ensureStore();
  const before = store.contactMessages.length;
  store.contactMessages = store.contactMessages.filter((m) => m.id !== id);
  saveStore(store);
  return store.contactMessages.length < before;
}

export function submitModerationReport(input: {
  targetType: ModerationReportRecord['targetType'];
  targetId?: string;
  targetLabel: string;
  reporterEmail: string;
  reason: string;
  details: string;
}): ModerationReportRecord {
  const targetLabel = sanitizeText(input.targetLabel, 140);
  const reporterEmail = sanitizeText(input.reporterEmail, 160);
  const reason = sanitizeText(input.reason, 100);
  const details = sanitizeText(input.details, 1500);
  if (reason.length < 3 || details.length < 5) {
    throw new Error('Please provide a clear report reason and description.');
  }

  const store = ensureStore();
  const rec: ModerationReportRecord = {
    id: `rep-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    targetType: ['user', 'article', 'news', 'general'].includes(input.targetType) ? input.targetType : 'general',
    targetId: sanitizeText(input.targetId, 80) || 'general',
    targetLabel: targetLabel || 'Platform Content',
    reporterEmail: reporterEmail || 'Anonymous Visitor',
    reason,
    details,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  store.moderationReports.unshift(rec);
  if (store.moderationReports.length > 500) {
    store.moderationReports = store.moderationReports.slice(0, 500);
  }
  if (rec.targetType === 'user' && rec.targetId) {
    const u = store.publicUsers.find((usr) => usr.id === rec.targetId || usr.email === rec.targetId);
    if (u) u.reportCount += 1;
  }
  saveStore(store);
  return rec;
}

export function updateModerationReport(
  id: string,
  reviewerEmail: string,
  patch: { status: ModerationReportRecord['status']; moderationNote?: string },
): ModerationReportRecord | null {
  const store = ensureStore();
  const rep = store.moderationReports.find((r) => r.id === id);
  if (!rep) return null;
  if (['pending', 'reviewed', 'action_taken', 'dismissed'].includes(patch.status)) {
    rep.status = patch.status;
  }
  if (typeof patch.moderationNote === 'string') {
    rep.moderationNote = sanitizeText(patch.moderationNote, 300);
  }
  rep.reviewedBy = reviewerEmail;
  rep.reviewedAt = new Date().toISOString();
  saveStore(store);
  return rep;
}

export function deleteModerationReport(id: string): boolean {
  const store = ensureStore();
  const before = store.moderationReports.length;
  store.moderationReports = store.moderationReports.filter((r) => r.id !== id);
  saveStore(store);
  return store.moderationReports.length < before;
}

// Database Health, Backup & Restore Engine (with SHA-256 integrity + optional AES-256-GCM encryption)
function ensureBackupsDir(): void {
  if (!BACKUPS_DIR.startsWith(DATA_DIR + path.sep)) throw new Error('Invalid backup directory path.');
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BACKUPS_DIR)) fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

export function getBackupPolicySettings(): BackupPolicySettings {
  const store = ensureStore();
  return store.backupPolicy ?? { ...DEFAULT_BACKUP_POLICY };
}

export function updateBackupPolicySettings(patch: Partial<BackupPolicySettings>): BackupPolicySettings {
  const store = ensureStore();
  const current = store.backupPolicy ?? { ...DEFAULT_BACKUP_POLICY };
  store.backupPolicy = {
    enabled: typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
    frequency: patch.frequency === 'weekly' ? 'weekly' : patch.frequency === 'daily' ? 'daily' : current.frequency,
    retentionDays:
      typeof patch.retentionDays === 'number' && Number.isFinite(patch.retentionDays)
        ? Math.min(365, Math.max(1, Math.round(patch.retentionDays)))
        : current.retentionDays,
    maxSnapshots:
      typeof patch.maxSnapshots === 'number' && Number.isFinite(patch.maxSnapshots)
        ? Math.min(200, Math.max(3, Math.round(patch.maxSnapshots)))
        : current.maxSnapshots,
    encryptWhenKeyPresent:
      typeof patch.encryptWhenKeyPresent === 'boolean' ? patch.encryptWhenKeyPresent : current.encryptWhenKeyPresent,
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  return store.backupPolicy;
}

interface BackupPlainPayload {
  exportedAt: string;
  version: number;
  adminStore: Partial<AdminStoreFile>;
  alertsStore: unknown;
  intelligenceArchive?: unknown;
}

interface StoredBackupEnvelope {
  format: 'dlh-backup-v3';
  exportedAt: string;
  encrypted: boolean;
  algorithm: string | null;
  checksumSha256: string;
  iv?: string;
  salt?: string;
  authTag?: string;
  ciphertext?: string;
  payload?: BackupPlainPayload;
}

function getBackupEncryptionSecret(): string | null {
  const raw = process.env.BACKUP_ENCRYPTION_KEY?.trim();
  return raw && raw.length >= 8 ? raw : null;
}

function parseAndVerifyBackupContent(rawText: string): {
  ok: boolean;
  encrypted: boolean;
  checksumSha256: string | null;
  payload?: BackupPlainPayload;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (parsed.format === 'dlh-backup-v3') {
      const env = parsed as unknown as StoredBackupEnvelope;
      if (env.encrypted) {
        const keySecret = getBackupEncryptionSecret();
        if (!keySecret) {
          return {
            ok: false,
            encrypted: true,
            checksumSha256: env.checksumSha256 || null,
            error: 'Backup is encrypted. Configure BACKUP_ENCRYPTION_KEY in Secrets to decrypt/verify.',
          };
        }
        if (!env.salt || !env.iv || !env.authTag || !env.ciphertext) {
          return { ok: false, encrypted: true, checksumSha256: null, error: 'Corrupted encrypted backup header.' };
        }
        const key = crypto.scryptSync(keySecret, Buffer.from(env.salt, 'hex'), 32);
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(env.iv, 'hex'));
        decipher.setAuthTag(Buffer.from(env.authTag, 'hex'));
        const decrypted = Buffer.concat([
          decipher.update(Buffer.from(env.ciphertext, 'hex')),
          decipher.final(),
        ]).toString('utf8');
        const actualHash = crypto.createHash('sha256').update(decrypted).digest('hex');
        if (!env.checksumSha256 || !verifyConstantTimeString(actualHash, env.checksumSha256)) {
          return { ok: false, encrypted: true, checksumSha256: actualHash, error: 'SHA-256 integrity mismatch.' };
        }
        return {
          ok: true,
          encrypted: true,
          checksumSha256: actualHash,
          payload: JSON.parse(decrypted) as BackupPlainPayload,
        };
      }
      if (!env.payload) {
        return { ok: false, encrypted: false, checksumSha256: null, error: 'Missing backup payload.' };
      }
      const canonical = JSON.stringify(env.payload);
      const actualHash = crypto.createHash('sha256').update(canonical).digest('hex');
      if (!env.checksumSha256 || !verifyConstantTimeString(actualHash, env.checksumSha256)) {
        return { ok: false, encrypted: false, checksumSha256: actualHash, error: 'SHA-256 integrity mismatch.' };
      }
      return { ok: true, encrypted: false, checksumSha256: actualHash, payload: env.payload };
    }

    // Legacy v2 plaintext backup support
    if (parsed.adminStore && typeof parsed.adminStore === 'object') {
      const legacyHash = crypto.createHash('sha256').update(rawText).digest('hex');
      return {
        ok: true,
        encrypted: false,
        checksumSha256: legacyHash,
        payload: parsed as unknown as BackupPlainPayload,
      };
    }
    return { ok: false, encrypted: false, checksumSha256: null, error: 'Unrecognized backup snapshot structure.' };
  } catch (err) {
    return {
      ok: false,
      encrypted: false,
      checksumSha256: null,
      error: err instanceof Error ? err.message : 'Failed to parse or decrypt backup snapshot.',
    };
  }
}

export function getDatabaseHealthStats() {
  ensureStore();
  ensureBackupsDir();
  const getSize = (filePath: string) => {
    try {
      return fs.existsSync(filePath) ? fs.statSync(filePath).size : 0;
    } catch {
      return 0;
    }
  };
  const adminBytes = getSize(STORE_PATH);
  const alertsBytes = getSize(path.resolve(DATA_DIR, 'price-alerts.json'));
  const archivePath = path.resolve(DATA_DIR, 'intelligence-archive.json');
  const archiveBytes = getSize(archivePath);
  const telemetryBytes = getSize(path.resolve(DATA_DIR, 'platform-telemetry.json'));
  const mediaStats = getMediaStorageStats();

  let archiveRecordCount = 0;
  try {
    if (fs.existsSync(archivePath)) {
      const arc = JSON.parse(fs.readFileSync(archivePath, 'utf8')) as {
        newsArchive?: unknown[];
        marketHistoryArchive?: unknown[];
        dailyBriefings?: unknown[];
      };
      archiveRecordCount =
        (arc.newsArchive?.length ?? 0) + (arc.marketHistoryArchive?.length ?? 0) + (arc.dailyBriefings?.length ?? 0);
    }
  } catch {
    archiveRecordCount = 0;
  }

  const backups = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => /^backup-[a-zA-Z0-9_-]+\.json$/.test(f))
    .map((f) => {
      const fp = path.resolve(BACKUPS_DIR, f);
      const st = fs.statSync(fp);
      let encrypted = false;
      let checksumSha256: string | null = null;
      try {
        const preview = JSON.parse(fs.readFileSync(fp, 'utf8')) as { encrypted?: boolean; checksumSha256?: string };
        encrypted = Boolean(preview.encrypted);
        checksumSha256 = typeof preview.checksumSha256 === 'string' ? preview.checksumSha256 : null;
      } catch {
        // ignore header inspect
      }
      return {
        filename: f,
        sizeBytes: st.size,
        createdAt: st.mtime.toISOString(),
        encrypted,
        checksumSha256,
      };
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const store = ensureStore();
  return {
    engine: 'Persistent JSON Document Store (Atomic FS + SHA-256 / AES-256-GCM)',
    status: 'healthy' as const,
    encryptionKeyConfigured: Boolean(getBackupEncryptionSecret()),
    backupPolicy: store.backupPolicy ?? { ...DEFAULT_BACKUP_POLICY },
    tables: [
      {
        name: 'admin_store',
        records:
          store.cmsArticles.length +
          store.customBulletins.length +
          store.announcements.length +
          store.publicUsers.length +
          store.staffAccounts.length +
          store.contactMessages.length,
        bytes: adminBytes,
      },
      { name: 'intelligence_archive', records: archiveRecordCount, bytes: archiveBytes },
      { name: 'price_alerts', records: -1, bytes: alertsBytes },
      { name: 'platform_telemetry', records: store.auditLogs.length, bytes: telemetryBytes },
      { name: 'media_uploads', records: mediaStats.fileCount, bytes: mediaStats.totalBytes },
    ],
    totalBytes: adminBytes + archiveBytes + alertsBytes + telemetryBytes + mediaStats.totalBytes,
    lastBackupAt: backups[0]?.createdAt ?? null,
    backups,
    backupLogs: store.backupLogs.slice(0, 25),
  };
}

export function createDatabaseBackup(actorEmail: string): {
  filename: string;
  sizeBytes: number;
  createdAt: string;
  checksumSha256: string;
  encrypted: boolean;
} {
  ensureStore();
  ensureBackupsDir();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup-${stamp}.json`;
  const target = path.resolve(BACKUPS_DIR, filename);
  if (!target.startsWith(BACKUPS_DIR + path.sep)) {
    throw new Error('Invalid backup target path.');
  }

  const rawAdmin = fs.existsSync(STORE_PATH) ? JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) : {};
  const alertsPath = path.resolve(DATA_DIR, 'price-alerts.json');
  const rawAlerts = fs.existsSync(alertsPath) ? JSON.parse(fs.readFileSync(alertsPath, 'utf8')) : {};
  const archivePath = path.resolve(DATA_DIR, 'intelligence-archive.json');
  const rawArchive = fs.existsSync(archivePath) ? JSON.parse(fs.readFileSync(archivePath, 'utf8')) : null;

  const exportedAt = new Date().toISOString();
  const payload: BackupPlainPayload = {
    exportedAt,
    version: 3,
    adminStore: rawAdmin,
    alertsStore: rawAlerts,
    intelligenceArchive: rawArchive,
  };
  const canonicalPayload = JSON.stringify(payload);
  const checksumSha256 = crypto.createHash('sha256').update(canonicalPayload).digest('hex');

  const policy = getBackupPolicySettings();
  const encKey = policy.encryptWhenKeyPresent ? getBackupEncryptionSecret() : null;

  let envelope: StoredBackupEnvelope;
  if (encKey) {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = crypto.scryptSync(encKey, salt, 32);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encryptedBuf = Buffer.concat([cipher.update(canonicalPayload, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    envelope = {
      format: 'dlh-backup-v3',
      exportedAt,
      encrypted: true,
      algorithm: 'aes-256-gcm',
      checksumSha256,
      salt: salt.toString('hex'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      ciphertext: encryptedBuf.toString('hex'),
    };
  } else {
    envelope = {
      format: 'dlh-backup-v3',
      exportedAt,
      encrypted: false,
      algorithm: null,
      checksumSha256,
      payload,
    };
  }

  const serialized = JSON.stringify(envelope, null, 2);
  writeAtomicJsonFile(target, envelope);

  const store = ensureStore();
  const sizeBytes = Buffer.byteLength(serialized, 'utf8');
  const createdAt = exportedAt;
  store.backupLogs.unshift({
    id: `bak-${Date.now()}`,
    filename,
    action: 'backup',
    actorEmail,
    sizeBytes,
    checksumSha256,
    encrypted: Boolean(encKey),
    createdAt,
  });
  if (store.backupLogs.length > 40) store.backupLogs = store.backupLogs.slice(0, 40);
  saveStore(store);

  return { filename, sizeBytes, createdAt, checksumSha256, encrypted: Boolean(encKey) };
}

export function pruneOldDatabaseBackups(retentionDays: number, maxSnapshots: number): number {
  ensureBackupsDir();
  const cutoffMs = Date.now() - Math.max(1, retentionDays) * 86_400_000;
  const files = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => /^backup-[a-zA-Z0-9_-]+\.json$/.test(f))
    .map((f) => {
      const fp = path.resolve(BACKUPS_DIR, f);
      return { filename: f, path: fp, mtimeMs: fs.statSync(fp).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  let removed = 0;
  files.forEach((f, idx) => {
    const overMax = idx >= maxSnapshots;
    const expired = idx >= 3 && f.mtimeMs < cutoffMs;
    if ((overMax || expired) && f.path.startsWith(BACKUPS_DIR + path.sep)) {
      fs.unlinkSync(f.path);
      removed += 1;
    }
  });
  return removed;
}

export function verifyDatabaseBackup(
  filename: string,
  actorEmail?: string,
): {
  ok: boolean;
  encrypted: boolean;
  checksumSha256: string | null;
  exportedAt?: string;
  error?: string;
} {
  if (!/^backup-[a-zA-Z0-9_-]+\.json$/.test(filename)) {
    return { ok: false, encrypted: false, checksumSha256: null, error: 'Invalid backup filename.' };
  }
  ensureBackupsDir();
  const target = path.resolve(BACKUPS_DIR, filename);
  if (!target.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(target)) {
    return { ok: false, encrypted: false, checksumSha256: null, error: 'Backup snapshot file not found.' };
  }
  const raw = fs.readFileSync(target, 'utf8');
  const verified = parseAndVerifyBackupContent(raw);
  if (actorEmail) {
    const store = ensureStore();
    store.backupLogs.unshift({
      id: `ver-${Date.now()}`,
      filename,
      action: 'verify',
      actorEmail,
      sizeBytes: fs.statSync(target).size,
      checksumSha256: verified.checksumSha256 ?? undefined,
      encrypted: verified.encrypted,
      createdAt: new Date().toISOString(),
    });
    if (store.backupLogs.length > 40) store.backupLogs = store.backupLogs.slice(0, 40);
    saveStore(store);
  }
  return {
    ok: verified.ok,
    encrypted: verified.encrypted,
    checksumSha256: verified.checksumSha256,
    exportedAt: verified.payload?.exportedAt,
    error: verified.error,
  };
}

export function readDatabaseBackupFile(filename: string): string | null {
  if (!/^backup-[a-zA-Z0-9_-]+\.json$/.test(filename)) return null;
  ensureBackupsDir();
  const target = path.resolve(BACKUPS_DIR, filename);
  if (!target.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(target)) return null;
  return fs.readFileSync(target, 'utf8');
}

export function restoreDatabaseBackup(filename: string, actorEmail: string): { ok: boolean; error?: string } {
  if (!/^backup-[a-zA-Z0-9_-]+\.json$/.test(filename)) {
    return { ok: false, error: 'Invalid backup filename.' };
  }
  ensureBackupsDir();
  const target = path.resolve(BACKUPS_DIR, filename);
  if (!target.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(target)) {
    return { ok: false, error: 'Backup snapshot file not found.' };
  }
  try {
    const raw = fs.readFileSync(target, 'utf8');
    const verified = parseAndVerifyBackupContent(raw);
    if (!verified.ok || !verified.payload) {
      return { ok: false, error: verified.error || 'Backup integrity verification failed.' };
    }
    const parsed = verified.payload;
    if (!parsed.adminStore || typeof parsed.adminStore !== 'object') {
      return { ok: false, error: 'Invalid backup snapshot structure.' };
    }
    const currentStore = ensureStore();
    // Preserve active admin credentials & staff accounts so owner doesn't lock themselves out!
    const restored: AdminStoreFile = {
      ...(parsed.adminStore as AdminStoreFile),
      adminCredentialHash: currentStore.adminCredentialHash,
      ownerMfaEnabled: currentStore.ownerMfaEnabled,
      ownerMfaSecret: currentStore.ownerMfaSecret,
      staffAccounts: currentStore.staffAccounts,
      siteSettings: mergeSettings(parsed.adminStore.siteSettings),
      backupPolicy: parsed.adminStore.backupPolicy ?? currentStore.backupPolicy ?? { ...DEFAULT_BACKUP_POLICY },
      backupLogs: [
        {
          id: `rst-${Date.now()}`,
          filename,
          action: 'restore' as const,
          actorEmail,
          sizeBytes: fs.statSync(target).size,
          checksumSha256: verified.checksumSha256 ?? undefined,
          encrypted: verified.encrypted,
          createdAt: new Date().toISOString(),
        },
        ...currentStore.backupLogs,
      ].slice(0, 40),
    };
    saveStore(restored);

    if (parsed.alertsStore && typeof parsed.alertsStore === 'object') {
      const alertsPath = path.resolve(DATA_DIR, 'price-alerts.json');
      if (alertsPath.startsWith(DATA_DIR + path.sep)) {
        writeAtomicJsonFile(alertsPath, parsed.alertsStore);
      }
    }
    if (parsed.intelligenceArchive && typeof parsed.intelligenceArchive === 'object') {
      const archivePath = path.resolve(DATA_DIR, 'intelligence-archive.json');
      if (archivePath.startsWith(DATA_DIR + path.sep)) {
        writeAtomicJsonFile(archivePath, parsed.intelligenceArchive);
      }
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Failed to parse or restore backup file.' };
  }
}
