import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface ProviderHealthRecord {
  id: string;
  name: string;
  category: 'Weather' | 'Markets' | 'Forex' | 'News' | 'Sports' | 'Emergencies' | 'Jobs' | 'Knowledge' | 'Trackers' | 'AI' | 'Messaging';
  provider: string;
  endpointHint: string;
  requiresSecret?: string;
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

export interface DailyTrafficPoint {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
  apiRequests: number;
  errors: number;
}

export interface SystemErrorEntry {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  path?: string;
}

export interface TelemetryStoreFile {
  totalPageViews: number;
  totalApiRequests: number;
  totalErrors: number;
  aiStats: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    lastRequestAt: string | null;
    lastError: string | null;
  };
  pageCounts: Record<string, number>;
  toolCounts: Record<string, number>;
  marketEngagement: Record<string, number>;
  searchQueries: Record<string, number>;
  deviceCounts: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  dailyTraffic: DailyTrafficPoint[];
  dailyVisitorHashes: {
    date: string;
    hashes: string[];
  };
  providers: Record<string, ProviderHealthRecord>;
  systemErrors: SystemErrorEntry[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const TELEMETRY_PATH = path.resolve(DATA_DIR, 'platform-telemetry.json');

const DEFAULT_PROVIDERS: Record<string, ProviderHealthRecord> = {
  open_meteo: {
    id: 'open_meteo',
    name: 'Weather & Geocoding',
    category: 'Weather',
    provider: 'Open-Meteo API',
    endpointHint: 'api.open-meteo.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Public forecast API (5-min server cache)',
  },
  yahoo_finance: {
    id: 'yahoo_finance',
    name: 'Stocks, Bullion, Oil & Crypto',
    category: 'Markets',
    provider: 'Yahoo Finance Public Chart',
    endpointHint: 'query1.finance.yahoo.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Delayed quotes (5-min server cache)',
  },
  exchangerate_api: {
    id: 'exchangerate_api',
    name: 'Global Currency Exchange',
    category: 'Forex',
    provider: 'ExchangeRate-API Open Feed',
    endpointHint: 'open.er-api.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Daily/hourly mid-market FX rates',
  },
  frankfurter_ecb: {
    id: 'frankfurter_ecb',
    name: 'ECB Historical FX',
    category: 'Forex',
    provider: 'Frankfurter / European Central Bank',
    endpointHint: 'api.frankfurter.app',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Historical currency time-series',
  },
  news_rss: {
    id: 'news_rss',
    name: 'International News RSS Feeds',
    category: 'News',
    provider: 'BBC, Al Jazeera, Dawn, Guardian & Reuters/AP RSS',
    endpointHint: 'Multiple verified RSS XML endpoints',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Aggregated every 5 minutes',
  },
  espncricinfo: {
    id: 'espncricinfo',
    name: 'Live Cricket Scorecards',
    category: 'Sports',
    provider: 'ESPNcricinfo Live RSS',
    endpointHint: 'static.cricinfo.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Live scorecard polling',
  },
  usgs_gdacs: {
    id: 'usgs_gdacs',
    name: 'Earthquakes & Disaster Alerts',
    category: 'Emergencies',
    provider: 'USGS & GDACS Official Feeds',
    endpointHint: 'earthquake.usgs.gov / gdacs.org',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Verified emergency alerts',
  },
  jobs_portals: {
    id: 'jobs_portals',
    name: 'Remote & Global Job Feeds',
    category: 'Jobs',
    provider: 'Remotive & Arbeitnow Public APIs',
    endpointHint: 'remotive.com / arbeitnow.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Public verified listings',
  },
  knowledge_quiz: {
    id: 'knowledge_quiz',
    name: 'World Countries, Wikipedia & Quiz',
    category: 'Knowledge',
    provider: 'REST Countries, Wikipedia, OpenTDB',
    endpointHint: 'restcountries.com / en.wikipedia.org / opentdb.com',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Educational & reference feeds',
  },
  adsb_flights: {
    id: 'adsb_flights',
    name: 'Live ADS-B Flight Radar',
    category: 'Trackers',
    provider: 'adsb.lol / OpenSky Public Radar',
    endpointHint: 'api.adsb.lol',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Public ADS-B transponder positions',
  },
  gemini_ai: {
    id: 'gemini_ai',
    name: 'AI Daily Assistant (Gemini)',
    category: 'AI',
    provider: 'Google Gemini SDK',
    endpointHint: 'generativelanguage.googleapis.com',
    requiresSecret: 'GEMINI_API_KEY',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Server-side secret required',
  },
  outbound_mail: {
    id: 'outbound_mail',
    name: 'Email Dispatch & Alerts',
    category: 'Messaging',
    provider: 'Resend / Webhook',
    endpointHint: 'api.resend.com',
    requiresSecret: 'RESEND_API_KEY',
    enabled: true,
    status: 'idle',
    lastSuccessAt: null,
    lastErrorAt: null,
    lastError: null,
    lastLatencyMs: null,
    totalRequests: 0,
    failedRequests: 0,
    rateLimitNote: 'Optional secret for email alerts & contact forwarding',
  },
};

let memoryStore: TelemetryStoreFile | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialStore(): TelemetryStoreFile {
  const providers: Record<string, ProviderHealthRecord> = {};
  for (const [k, v] of Object.entries(DEFAULT_PROVIDERS)) {
    providers[k] = { ...v };
    if (v.requiresSecret) {
      const configured =
        v.requiresSecret === 'GEMINI_API_KEY'
          ? Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY')
          : Boolean(process.env.RESEND_API_KEY?.trim() || process.env.CONTACT_WEBHOOK_URL?.trim());
      if (!configured) providers[k].status = 'unconfigured';
    }
  }
  return {
    totalPageViews: 0,
    totalApiRequests: 0,
    totalErrors: 0,
    aiStats: {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      lastRequestAt: null,
      lastError: null,
    },
    pageCounts: {},
    toolCounts: {},
    marketEngagement: {},
    searchQueries: {},
    deviceCounts: { desktop: 0, mobile: 0, tablet: 0 },
    dailyTraffic: [{ date: todayDateKey(), pageViews: 0, uniqueVisitors: 0, apiRequests: 0, errors: 0 }],
    dailyVisitorHashes: { date: todayDateKey(), hashes: [] },
    providers,
    systemErrors: [],
  };
}

function loadStore(): TelemetryStoreFile {
  if (memoryStore) return memoryStore;
  if (!TELEMETRY_PATH.startsWith(DATA_DIR + path.sep)) {
    memoryStore = createInitialStore();
    return memoryStore;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(TELEMETRY_PATH)) {
    memoryStore = createInitialStore();
    fs.writeFileSync(TELEMETRY_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
    return memoryStore;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(TELEMETRY_PATH, 'utf8')) as Partial<TelemetryStoreFile>;
    const base = createInitialStore();
    const mergedProviders: Record<string, ProviderHealthRecord> = { ...base.providers };
    if (parsed.providers && typeof parsed.providers === 'object') {
      for (const [k, v] of Object.entries(parsed.providers)) {
        if (mergedProviders[k] && v) {
          mergedProviders[k] = { ...mergedProviders[k], ...v };
          if (mergedProviders[k].requiresSecret) {
            const configured =
              mergedProviders[k].requiresSecret === 'GEMINI_API_KEY'
                ? Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY')
                : Boolean(process.env.RESEND_API_KEY?.trim() || process.env.CONTACT_WEBHOOK_URL?.trim());
            if (!configured) mergedProviders[k].status = 'unconfigured';
            else if (mergedProviders[k].status === 'unconfigured') mergedProviders[k].status = 'idle';
          }
        }
      }
    }
    memoryStore = {
      totalPageViews: typeof parsed.totalPageViews === 'number' ? parsed.totalPageViews : 0,
      totalApiRequests: typeof parsed.totalApiRequests === 'number' ? parsed.totalApiRequests : 0,
      totalErrors: typeof parsed.totalErrors === 'number' ? parsed.totalErrors : 0,
      aiStats: { ...base.aiStats, ...(parsed.aiStats ?? {}) },
      pageCounts: parsed.pageCounts && typeof parsed.pageCounts === 'object' ? parsed.pageCounts : {},
      toolCounts: parsed.toolCounts && typeof parsed.toolCounts === 'object' ? parsed.toolCounts : {},
      marketEngagement: parsed.marketEngagement && typeof parsed.marketEngagement === 'object' ? parsed.marketEngagement : {},
      searchQueries: parsed.searchQueries && typeof parsed.searchQueries === 'object' ? parsed.searchQueries : {},
      deviceCounts: { ...base.deviceCounts, ...(parsed.deviceCounts ?? {}) },
      dailyTraffic: Array.isArray(parsed.dailyTraffic) && parsed.dailyTraffic.length > 0 ? parsed.dailyTraffic.slice(-30) : base.dailyTraffic,
      dailyVisitorHashes:
        parsed.dailyVisitorHashes && typeof parsed.dailyVisitorHashes.date === 'string'
          ? {
              date: parsed.dailyVisitorHashes.date,
              hashes: Array.isArray(parsed.dailyVisitorHashes.hashes) ? parsed.dailyVisitorHashes.hashes.slice(-2000) : [],
            }
          : base.dailyVisitorHashes,
      providers: mergedProviders,
      systemErrors: Array.isArray(parsed.systemErrors) ? parsed.systemErrors.slice(0, 100) : [],
    };
    return memoryStore;
  } catch {
    memoryStore = createInitialStore();
    return memoryStore;
  }
}

function flushTelemetrySync(): void {
  if (!memoryStore || !TELEMETRY_PATH.startsWith(DATA_DIR + path.sep)) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpPath = `${TELEMETRY_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(memoryStore, null, 2), 'utf8');
    fs.renameSync(tmpPath, TELEMETRY_PATH);
  } catch {
    // Ignore background flush errors
  }
}

let shutdownHooksAttached = false;
function ensureShutdownFlushHooks(): void {
  if (shutdownHooksAttached) return;
  shutdownHooksAttached = true;
  process.once('beforeExit', flushTelemetrySync);
  process.once('SIGINT', () => {
    flushTelemetrySync();
    process.exit(0);
  });
  process.once('SIGTERM', () => {
    flushTelemetrySync();
    process.exit(0);
  });
}

function scheduleFlush(): void {
  ensureShutdownFlushHooks();
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushTelemetrySync();
  }, 1500);
}

function getTodayBucket(store: TelemetryStoreFile): DailyTrafficPoint {
  const today = todayDateKey();
  if (store.dailyVisitorHashes.date !== today) {
    store.dailyVisitorHashes = { date: today, hashes: [] };
  }
  let bucket = store.dailyTraffic.find((d) => d.date === today);
  if (!bucket) {
    bucket = { date: today, pageViews: 0, uniqueVisitors: 0, apiRequests: 0, errors: 0 };
    store.dailyTraffic.push(bucket);
    if (store.dailyTraffic.length > 30) store.dailyTraffic = store.dailyTraffic.slice(-30);
  }
  return bucket;
}

function detectDeviceCategory(ua: string): 'desktop' | 'mobile' | 'tablet' {
  const lower = ua.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(lower)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(lower)) return 'mobile';
  return 'desktop';
}

function trimCounterMap(map: Record<string, number>, maxKeys = 120): void {
  const keys = Object.keys(map);
  if (keys.length <= maxKeys) return;
  const sorted = keys.sort((a, b) => (map[b] ?? 0) - (map[a] ?? 0)).slice(0, maxKeys);
  const keep = new Set(sorted);
  for (const k of keys) {
    if (!keep.has(k)) delete map[k];
  }
}

export function trackPageView(input: {
  path: string;
  visitorSeed: string;
  userAgent: string;
  searchQuery?: string;
  toolId?: string;
  marketSlug?: string;
}): void {
  const store = loadStore();
  const bucket = getTodayBucket(store);

  const cleanPath = (input.path || '/').slice(0, 120);
  if (!cleanPath.startsWith('/admin')) {
    store.totalPageViews += 1;
    bucket.pageViews += 1;
    store.pageCounts[cleanPath] = (store.pageCounts[cleanPath] ?? 0) + 1;
    trimCounterMap(store.pageCounts);

    const dev = detectDeviceCategory(input.userAgent || '');
    store.deviceCounts[dev] = (store.deviceCounts[dev] ?? 0) + 1;

    const hash = crypto
      .createHash('sha256')
      .update(`${todayDateKey()}:${input.visitorSeed}:${input.userAgent}`)
      .digest('hex')
      .slice(0, 16);
    if (!store.dailyVisitorHashes.hashes.includes(hash) && store.dailyVisitorHashes.hashes.length < 5000) {
      store.dailyVisitorHashes.hashes.push(hash);
      bucket.uniqueVisitors = store.dailyVisitorHashes.hashes.length;
    }
  }

  if (input.searchQuery && input.searchQuery.trim().length >= 2) {
    const q = input.searchQuery.trim().toLowerCase().slice(0, 80);
    store.searchQueries[q] = (store.searchQueries[q] ?? 0) + 1;
    trimCounterMap(store.searchQueries, 80);
  }

  if (input.toolId && input.toolId.trim()) {
    const t = input.toolId.trim().slice(0, 80);
    store.toolCounts[t] = (store.toolCounts[t] ?? 0) + 1;
    trimCounterMap(store.toolCounts, 60);
  }

  if (input.marketSlug && input.marketSlug.trim()) {
    const m = input.marketSlug.trim().slice(0, 60);
    store.marketEngagement[m] = (store.marketEngagement[m] ?? 0) + 1;
    trimCounterMap(store.marketEngagement, 40);
  }

  scheduleFlush();
}

export function trackApiRequest(
  apiPath: string,
  statusCode: number,
  latencyMs = 0,
  upstreamOk?: boolean,
): void {
  const store = loadStore();
  const bucket = getTodayBucket(store);
  store.totalApiRequests += 1;
  bucket.apiRequests += 1;
  if (statusCode >= 500) {
    store.totalErrors += 1;
    bucket.errors += 1;
  }

  const healthy = statusCode < 500 && upstreamOk !== false;
  const degradedReason =
    statusCode >= 500
      ? `HTTP ${statusCode}`
      : upstreamOk === false
        ? 'Upstream feed temporarily unavailable'
        : undefined;
  const degradedOnly = statusCode < 500 && upstreamOk === false;

  if (apiPath.startsWith('/api/weather')) recordProviderCall('open_meteo', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/markets')) recordProviderCall('yahoo_finance', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/currency')) recordProviderCall('exchangerate_api', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/news')) recordProviderCall('news_rss', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/sports')) recordProviderCall('espncricinfo', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/emergencies')) recordProviderCall('usgs_gdacs', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/jobs')) recordProviderCall('jobs_portals', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/flights')) recordProviderCall('adsb_flights', healthy, latencyMs, degradedReason, degradedOnly);
  else if (apiPath.startsWith('/api/knowledge') || apiPath.startsWith('/api/quiz') || apiPath.startsWith('/api/world')) {
    recordProviderCall('knowledge_quiz', healthy, latencyMs, degradedReason, degradedOnly);
  }

  scheduleFlush();
}

export function recordProviderCall(
  providerId: string,
  ok: boolean,
  latencyMs: number,
  errorMessage?: string,
  degradedOnly = false,
): void {
  const store = loadStore();
  const rec = store.providers[providerId];
  if (!rec) return;
  rec.totalRequests += 1;
  if (latencyMs >= 0) rec.lastLatencyMs = Math.max(1, Math.round(latencyMs));
  const now = new Date().toISOString();
  if (ok) {
    rec.status = 'healthy';
    rec.lastSuccessAt = now;
  } else {
    rec.failedRequests += 1;
    rec.status =
      rec.requiresSecret && !isSecretConfigured(rec.requiresSecret)
        ? 'unconfigured'
        : degradedOnly
          ? 'degraded'
          : 'error';
    rec.lastErrorAt = now;
    if (errorMessage) {
      rec.lastError = errorMessage.slice(0, 240);
      if (!degradedOnly) {
        recordSystemError(rec.name, errorMessage);
      }
    }
  }
  scheduleFlush();
}

export function recordAiCall(ok: boolean, latencyMs: number, errorMessage?: string): void {
  const store = loadStore();
  store.aiStats.totalRequests += 1;
  store.aiStats.lastRequestAt = new Date().toISOString();
  if (ok) {
    store.aiStats.successfulRequests += 1;
  } else {
    store.aiStats.failedRequests += 1;
    if (errorMessage) store.aiStats.lastError = errorMessage.slice(0, 240);
  }
  recordProviderCall('gemini_ai', ok, latencyMs, errorMessage);
  scheduleFlush();
}

export function recordSystemError(source: string, message: string, reqPath?: string): void {
  const store = loadStore();
  const bucket = getTodayBucket(store);
  store.totalErrors += 1;
  bucket.errors += 1;
  store.systemErrors.unshift({
    id: `err-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    source: source.slice(0, 60),
    message: message.slice(0, 260),
    path: reqPath?.slice(0, 120),
  });
  if (store.systemErrors.length > 100) {
    store.systemErrors = store.systemErrors.slice(0, 100);
  }
  scheduleFlush();
}

function isSecretConfigured(secretName: string): boolean {
  if (secretName === 'GEMINI_API_KEY') {
    const k = process.env.GEMINI_API_KEY?.trim();
    return Boolean(k && k !== 'MY_GEMINI_API_KEY');
  }
  if (secretName === 'RESEND_API_KEY') {
    return Boolean(process.env.RESEND_API_KEY?.trim() || process.env.CONTACT_WEBHOOK_URL?.trim());
  }
  return Boolean(process.env[secretName]?.trim());
}

export function setProviderEnabled(providerId: string, enabled: boolean): ProviderHealthRecord | null {
  const store = loadStore();
  const rec = store.providers[providerId];
  if (!rec) return null;
  rec.enabled = enabled;
  scheduleFlush();
  return { ...rec };
}

export function isProviderEnabled(providerId: string): boolean {
  const store = loadStore();
  return store.providers[providerId]?.enabled ?? true;
}

export function getTelemetrySnapshot() {
  const store = loadStore();
  const providersList = Object.values(store.providers).map((p) => ({
    ...p,
    secretConfigured: p.requiresSecret ? isSecretConfigured(p.requiresSecret) : true,
  }));

  const topPages = Object.entries(store.pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([pathName, views]) => ({ path: pathName, views }));

  const topTools = Object.entries(store.toolCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([tool, uses]) => ({ tool, uses }));

  const topMarkets = Object.entries(store.marketEngagement)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([market, views]) => ({ market, views }));

  const topSearches = Object.entries(store.searchQueries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([query, count]) => ({ query, count }));

  return {
    totalPageViews: store.totalPageViews,
    totalApiRequests: store.totalApiRequests,
    totalErrors: store.totalErrors,
    uniqueVisitorsToday: store.dailyVisitorHashes.date === todayDateKey() ? store.dailyVisitorHashes.hashes.length : 0,
    aiStats: { ...store.aiStats },
    deviceCounts: { ...store.deviceCounts },
    dailyTraffic: store.dailyTraffic,
    topPages,
    topTools,
    topMarkets,
    topSearches,
    providers: providersList,
    systemErrors: store.systemErrors.slice(0, 40),
  };
}
