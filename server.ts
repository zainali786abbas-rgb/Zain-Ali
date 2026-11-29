import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  clearDataCaches,
  fetchCurrencyHistory,
  fetchCurrencyRates,
  fetchEmergencyIncidents,
  fetchJobsFeed,
  fetchMarketHistory,
  fetchMarketsData,
  fetchNewsFeed,
  fetchProduceMarket,
  fetchQuotesForTickers,
  fetchSportsCenter,
  fetchTrendingGlobal,
  fetchWeatherData,
  reverseGeocodeCoords,
  searchWeatherCities,
} from './server/dataProviders.ts';
import { answerHistoricalArchiveQuestion, runAiAssistantChat } from './server/aiService.ts';
import {
  addAutomationSource,
  getAutomationDashboardState,
  getLatestDailyBriefings,
  getVerificationEnrichmentForLiveNews,
  moderateArchivedNewsItem,
  runAutomationJobById,
  searchHistoricalArchive,
  startPersistentAutomationScheduler,
  updateAnomalyStatus,
  updateAutomationJobConfig,
  updateAutomationSource,
  updatePublishPolicies,
  updateSuggestionStatus,
} from './server/automationService.ts';
import {
  createPriceAlert,
  deletePriceAlert,
  listAlertsState,
  markNotificationsRead,
  runScheduledAlertCheck,
  startBackgroundAlertMonitor,
  updatePriceAlert,
} from './server/alertService.ts';
import {
  fetchCountryWikipediaSummary,
  fetchFlightsFeed,
  fetchGlobalEvents,
  fetchKnowledgeHub,
  fetchPersonalizedIntelligenceFeed,
  fetchQuizQuestions,
  fetchShippingIntelligence,
  fetchTravelDestinationInfo,
  fetchWorldCountries,
} from './server/superPlatformProviders.ts';
import {
  addContactMessage,
  addMediaAsset,
  appendAuditLog,
  authenticateAdminLogin,
  authenticatePublicUser,
  beginMfaSetup,
  changeAdminPassword,
  claimInitialAdminPassword,
  confirmMfaEnable,
  createAdminSessionToken,
  createCmsArticle,
  createCustomBulletin,
  createDatabaseBackup,
  createScopedAnnouncement,
  createStaffAccount,
  deleteCmsArticle,
  deleteContactMessage,
  deleteCustomBulletin,
  deleteMediaAsset,
  deleteModerationReport,
  deleteScopedAnnouncement,
  deleteStaffAccount,
  disableMfa,
  getActorMfaEnabled,
  getAdminAuthStatus,
  getAdminFullState,
  getAiControlSettings,
  getDatabaseHealthStats,
  getPublicSiteConfig,
  getSeoControlSettings,
  hasAdminPermission,
  listActiveSessions,
  readDatabaseBackupFile,
  registerPublicUser,
  resetSiteSettings,
  restoreDatabaseBackup,
  revokeSessionById,
  submitModerationReport,
  updateAdControlSettings,
  updateAiControlSettings,
  updateBackupPolicySettings,
  updateCmsArticle,
  updateContactMessageStatus,
  updateCustomBulletin,
  updateMarketControls,
  updateMediaAsset,
  updateModerationReport,
  updatePublicUserStatus,
  updateScopedAnnouncement,
  updateSeoControlSettings,
  updateSiteSettings,
  updateStaffAccount,
  verifyAdminSessionToken,
  verifyDatabaseBackup,
  verifyPublicUserToken,
  type AdminPermission,
  type AdminSessionMeta,
} from './server/adminService.ts';
import {
  resolveUploadedMediaFile,
  saveUploadedMediaDataUrl,
} from './server/mediaService.ts';
import {
  getTelemetrySnapshot,
  recordProviderCall,
  recordSystemError,
  setProviderEnabled,
  trackApiRequest,
  trackPageView,
} from './server/telemetryService.ts';
import { ARTICLES } from './src/data/articles.ts';

const MARKET_SLUGS = [
  'gold',
  'silver',
  'crude-oil',
  'natural-gas',
  'vegetables',
  'fruits',
  'stocks',
  'forex',
  'crypto',
  'agriculture',
  'fuel',
  'industrial-metals',
  'food-commodities',
  'bonds',
  'indices',
];

const STATIC_ROUTES = [
  '/',
  '/weather',
  '/markets',
  ...MARKET_SLUGS.map((s) => `/markets/${s}`),
  '/news',
  '/trending',
  '/emergencies',
  '/sports',
  '/entertainment',
  '/jobs',
  '/companies',
  '/business',
  '/technology',
  '/education',
  '/travel',
  '/articles',
  '/tools',
  '/ai-assistant',
  '/world-explorer',
  '/price-alerts',
  '/knowledge',
  '/infographics',
  '/planner',
  '/dashboard',
  '/events',
  '/flights',
  '/shipping',
  '/fuel-prices',
  '/agriculture',
  '/property',
  '/feed',
  '/about',
  '/privacy',
  '/terms',
  '/contact',
  '/search',
];

function sanitizeString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getSafeBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\/[a-zA-Z0-9.-]+(:\d+)?(\/.*)?$/.test(envUrl)) {
    return envUrl.replace(/\/$/, '');
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const rawHost = req.get('host') || 'localhost:3000';
  const safeHost = rawHost.replace(/[^a-zA-Z0-9.:-]/g, '') || 'localhost:3000';
  return `${proto}://${safeHost}`;
}

function createRateLimiter(windowMs: number, maxRequests: number | (() => number), errorMessage: string) {
  const hits = new Map<string, number[]>();
  let ops = 0;

  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    const limit = Math.max(1, typeof maxRequests === 'function' ? maxRequests() : maxRequests);
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    const windowStart = now - windowMs;
    const recent = (hits.get(ip) ?? []).filter((ts) => ts > windowStart);

    if (recent.length >= limit) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({ ok: false, error: errorMessage });
      return;
    }

    recent.push(now);
    hits.set(ip, recent);

    ops += 1;
    if (ops % 200 === 0 || hits.size > 1000) {
      for (const [k, timestamps] of hits.entries()) {
        const active = timestamps.filter((ts) => ts > windowStart);
        if (active.length === 0) hits.delete(k);
        else hits.set(k, active);
      }
    }

    next();
  };
}

function asyncRoute(
  handler: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void> | void,
) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });
  // Conditional JSON body limit: 5MB strictly for admin media upload, 100KB everywhere else
  const mediaJsonParser = express.json({ limit: '5mb' });
  const defaultJsonParser = express.json({ limit: '100kb' });
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/admin/media')) {
      mediaJsonParser(req, res, next);
      return;
    }
    defaultJsonParser(req, res, next);
  });

  // Track real API traffic, latency, and upstream provider status
  app.use('/api', (req, res, next) => {
    if (req.path === '/telemetry/track' || req.path.startsWith('/admin')) {
      next();
      return;
    }
    const startedAt = Date.now();
    const origJson = res.json.bind(res);
    res.json = ((payload: unknown) => {
      if (payload && typeof payload === 'object' && 'dataMode' in payload && (payload as { dataMode?: string }).dataMode === 'unavailable') {
        res.locals.upstreamOk = false;
      }
      return origJson(payload);
    }) as express.Response['json'];
    res.on('finish', () => {
      trackApiRequest(
        `/api${req.path}`,
        res.statusCode,
        Date.now() - startedAt,
        res.locals.upstreamOk as boolean | undefined,
      );
    });
    next();
  });

  // Serve validated uploaded media assets safely from disk
  app.get('/media-uploads/:filename', (req, res) => {
    const resolved = resolveUploadedMediaFile(sanitizeString(req.params.filename, 120));
    if (!resolved) {
      res.status(404).json({ ok: false, error: 'Media file not found.' });
      return;
    }
    res.setHeader('Content-Type', resolved.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved.filePath);
  });

  const aiLimiter = createRateLimiter(
    60_000,
    () => getAiControlSettings().maxRequestsPerMinute,
    'Too many AI requests. Please wait a minute and try again.',
  );
  const contactLimiter = createRateLimiter(10 * 60_000, 8, 'Too many contact submissions. Please try again shortly.');
  const alertWriteLimiter = createRateLimiter(60_000, 30, 'Too many alert changes. Please wait a moment.');
  const refreshLimiter = createRateLimiter(60_000, 6, 'Please wait before refreshing caches again.');
  const adminAuthLimiter = createRateLimiter(10 * 60_000, 20, 'Too many admin authentication attempts. Please wait a few minutes.');
  const adminActionLimiter = createRateLimiter(60_000, 120, 'Too many admin requests. Please slow down briefly.');
  const userAuthLimiter = createRateLimiter(10 * 60_000, 20, 'Too many account attempts. Please wait a few minutes.');

  interface AdminRequest extends express.Request {
    adminSession?: AdminSessionMeta;
  }

  const requireAdmin: express.RequestHandler = (req: AdminRequest, res, next) => {
    const authHeader = req.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifyAdminSessionToken(token);
    if (!session) {
      res.status(401).json({ ok: false, error: 'Unauthorized. Please sign in to the Super Admin Dashboard.' });
      return;
    }
    req.adminSession = session;
    next();
  };

  function requirePerm(perm: AdminPermission): express.RequestHandler {
    return (req: AdminRequest, res, next) => {
      if (!req.adminSession || !hasAdminPermission(req.adminSession, perm)) {
        res.status(403).json({
          ok: false,
          error: `Permission denied. Your role lacks access to the ${perm} module.`,
        });
        return;
      }
      next();
    };
  }

  const requireSuperAdmin: express.RequestHandler = (req: AdminRequest, res, next) => {
    if (!req.adminSession || req.adminSession.role !== 'super_admin') {
      res.status(403).json({ ok: false, error: 'Only a Super Admin can perform this privileged operation.' });
      return;
    }
    next();
  };

  // Telemetry & Public Config endpoints
  app.post('/api/telemetry/track', (req, res) => {
    const pagePath = typeof req.body?.path === 'string' ? sanitizeString(req.body.path, 120) : '/';
    const searchQuery = typeof req.body?.searchQuery === 'string' ? sanitizeString(req.body.searchQuery, 80) : undefined;
    const toolId = typeof req.body?.toolId === 'string' ? sanitizeString(req.body.toolId, 80) : undefined;
    const marketSlug = typeof req.body?.marketSlug === 'string' ? sanitizeString(req.body.marketSlug, 60) : undefined;
    const visitorSeed = (req.ip || req.socket.remoteAddress || 'visitor').slice(0, 64);
    const userAgent = req.get('user-agent') || '';
    trackPageView({ path: pagePath, visitorSeed, userAgent, searchQuery, toolId, marketSlug });
    res.json({ ok: true });
  });

  app.get('/api/site-config', (_req, res) => {
    res.json(getPublicSiteConfig());
  });

  // Public CMS + Static Articles endpoint
  app.get('/api/articles', (_req, res) => {
    const { cmsArticles } = getPublicSiteConfig();
    const mappedCms = cmsArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      readingTime: a.readingTime,
      publishedAt: a.updatedAt.slice(0, 10),
      author: a.author,
      summary: a.summary,
      image: a.image,
      imageAlt: a.imageAlt,
      keyTakeaways: a.keyTakeaways,
      bodyParagraphs: a.bodyParagraphs,
      tags: a.tags,
      featured: a.featured,
      isCms: true,
    }));
    res.json({ articles: [...mappedCms, ...ARTICLES] });
  });

  app.get('/api/articles/:slug', (req, res) => {
    const slug = sanitizeString(req.params.slug, 100);
    const { cmsArticles } = getPublicSiteConfig();
    const cms = cmsArticles.find((a) => a.slug === slug);
    if (cms) {
      res.json({
        article: {
          slug: cms.slug,
          title: cms.title,
          category: cms.category,
          readingTime: cms.readingTime,
          publishedAt: cms.updatedAt.slice(0, 10),
          author: cms.author,
          summary: cms.summary,
          image: cms.image,
          imageAlt: cms.imageAlt,
          keyTakeaways: cms.keyTakeaways,
          bodyParagraphs: cms.bodyParagraphs,
          tags: cms.tags,
          featured: cms.featured,
          isCms: true,
        },
      });
      return;
    }
    const builtIn = ARTICLES.find((a) => a.slug === slug);
    if (!builtIn) {
      res.status(404).json({ ok: false, error: 'Article not found.' });
      return;
    }
    res.json({ article: builtIn });
  });

  // Public Member Accounts (strictly role: 'user', never admin!) & Moderation Reports
  app.post('/api/users/register', userAuthLimiter, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name : '';
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const savedCity = typeof req.body?.savedCity === 'string' ? req.body.savedCity : undefined;

    const reg = registerPublicUser({ name, email, password, savedCity });
    if (!reg.ok) {
      res.status(400).json(reg);
      return;
    }
    const auth = authenticatePublicUser(email, password);
    res.status(201).json({ ok: true, user: auth.user ?? reg.user, token: auth.token });
  });

  app.post('/api/users/login', userAuthLimiter, (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const auth = authenticatePublicUser(email, password);
    if (!auth.ok) {
      res.status(401).json(auth);
      return;
    }
    res.json(auth);
  });

  app.get('/api/users/me', (req, res) => {
    const authHeader = req.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const user = verifyPublicUserToken(token);
    if (!user) {
      res.status(401).json({ ok: false, error: 'Not signed in.' });
      return;
    }
    res.json({ ok: true, user });
  });

  app.post('/api/reports', contactLimiter, (req, res) => {
    try {
      const authHeader = req.get('authorization') || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const user = verifyPublicUserToken(token);
      const report = submitModerationReport({
        targetType: req.body?.targetType,
        targetId: req.body?.targetId,
        targetLabel: req.body?.targetLabel,
        reporterEmail: user?.email || req.body?.reporterEmail || 'Visitor',
        reason: req.body?.reason,
        details: req.body?.details,
      });
      res.status(201).json({ ok: true, report });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to submit report.' });
    }
  });

  // Admin Authentication & MFA endpoints
  app.get('/api/admin/auth/status', (req, res) => {
    const status = getAdminAuthStatus();
    const authHeader = req.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifyAdminSessionToken(token);
    res.json({
      ...status,
      authenticated: Boolean(session),
      actor: session
        ? {
            id: session.staffId,
            name: session.name,
            email: session.email,
            role: session.role,
            permissions: session.permissions,
          }
        : null,
    });
  });

  app.post('/api/admin/auth/setup', adminAuthLimiter, (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name : undefined;
    const email = typeof req.body?.email === 'string' ? req.body.email : undefined;
    const result = claimInitialAdminPassword({ password, name, email });
    if (!result.ok || !result.actor) {
      res.status(400).json(result);
      return;
    }
    const session = createAdminSessionToken(result.actor, req.get('user-agent') || 'Browser');
    res.status(201).json({ ok: true, ...session, actor: result.actor });
  });

  app.post('/api/admin/auth/login', adminAuthLimiter, (req, res) => {
    const status = getAdminAuthStatus();
    if (status.needsSetup) {
      res.status(400).json({ ok: false, error: 'Super Admin access has not been claimed yet. Complete initial setup first.' });
      return;
    }
    const email = typeof req.body?.email === 'string' ? req.body.email : undefined;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const totpCode = typeof req.body?.totpCode === 'string' ? req.body.totpCode : undefined;
    const auth = authenticateAdminLogin({
      email,
      password,
      totpCode,
      userAgent: req.get('user-agent') || 'Browser',
    });
    if (!auth.ok || !auth.actor) {
      res.status(auth.requiresMfa ? 200 : 401).json(auth);
      return;
    }
    const session = createAdminSessionToken(auth.actor, req.get('user-agent') || 'Browser');
    res.json({ ok: true, ...session, actor: auth.actor });
  });

  app.post('/api/admin/auth/logout', requireAdmin, (req: AdminRequest, res) => {
    if (req.adminSession?.sessionId) {
      revokeSessionById(req.adminSession.sessionId);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', adminActionLimiter, requireAdmin, (req: AdminRequest, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const result = changeAdminPassword(req.adminSession!.staffId, currentPassword, newPassword);
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'security',
      action: 'Password changed',
    });
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/mfa/setup', adminActionLimiter, requireAdmin, (req: AdminRequest, res) => {
    const mfa = beginMfaSetup(req.adminSession!.staffId, req.adminSession!.email);
    res.json({ ok: true, ...mfa });
  });

  app.post('/api/admin/auth/mfa/enable', adminActionLimiter, requireAdmin, (req: AdminRequest, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const result = confirmMfaEnable(req.adminSession!.staffId, code);
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'security',
      action: 'Enabled 2FA TOTP authentication',
    });
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/mfa/disable', adminActionLimiter, requireAdmin, (req: AdminRequest, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const result = disableMfa(req.adminSession!.staffId, currentPassword);
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'security',
      action: 'Disabled 2FA TOTP authentication',
    });
    res.json({ ok: true });
  });

  // Protected Super Admin Control Center endpoints
  app.get('/api/admin/overview', adminActionLimiter, requireAdmin, requirePerm('overview'), asyncRoute(async (req: AdminRequest, res) => {
    const [adminState, alertsState] = await Promise.all([
      Promise.resolve(getAdminFullState()),
      listAlertsState(),
    ]);
    const telemetry = getTelemetrySnapshot();
    const dbStats = getDatabaseHealthStats();
    const mem = process.memoryUsage();
    const actor = req.adminSession!;
    const canSeeStaff = actor.role === 'super_admin' || actor.permissions.includes('staff');
    const canSeeSecurity = actor.role === 'super_admin' || actor.permissions.includes('security');

    res.json({
      ok: true,
      actor: {
        id: actor.staffId,
        name: actor.name,
        email: actor.email,
        role: actor.role,
        permissions: actor.permissions,
        sessionId: actor.sessionId,
        mfaEnabled: getActorMfaEnabled(actor.staffId),
      },
      ...adminState,
      staffAccounts: canSeeStaff ? adminState.staffAccounts : [],
      loginHistory: canSeeSecurity ? adminState.loginHistory : [],
      activeSessions: canSeeSecurity ? adminState.activeSessions : [],
      alerts: alertsState.alerts,
      notifications: alertsState.notifications,
      lastMonitorRunAt: alertsState.lastMonitorRunAt,
      telemetry,
      database: dbStats,
      system: {
        status: 'healthy',
        uptimeSeconds: Math.round(process.uptime()),
        memoryRssMb: Math.round(mem.rss / (1024 * 1024)),
        heapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
        nodeVersion: process.version,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
        emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
        webhookConfigured: Boolean(process.env.CONTACT_WEBHOOK_URL?.trim()),
        envPasscodeActive: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      },
    });
  }));

  app.get('/api/admin/analytics', adminActionLimiter, requireAdmin, requirePerm('analytics'), (_req, res) => {
    res.json({ ok: true, telemetry: getTelemetrySnapshot() });
  });

  // Website Settings & Page Structure (strictly scoped permission enforcement)
  const SETTINGS_ONLY_KEYS = [
    'siteTitle',
    'siteTagline',
    'siteDescription',
    'heroTitle',
    'heroSubtitle',
    'logoUrl',
    'faviconUrl',
    'contactEmail',
    'contactPhone',
    'socialLinks',
    'defaultLanguage',
    'defaultTimezone',
    'defaultCurrency',
    'defaultTheme',
    'publicVisibility',
    'defaultNotificationsEnabled',
    'announcement',
    'maintenanceMode',
  ] as const;
  const STRUCTURE_ONLY_KEYS = ['sections', 'sectionsOrder', 'hiddenNavLinks', 'customFooterLinks'] as const;

  app.put('/api/admin/settings', adminActionLimiter, requireAdmin, (req: AdminRequest, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const touchesSettings = SETTINGS_ONLY_KEYS.some((k) => body[k] !== undefined);
    const touchesStructure = STRUCTURE_ONLY_KEYS.some((k) => body[k] !== undefined);

    if (touchesSettings && !hasAdminPermission(req.adminSession!, 'settings')) {
      res.status(403).json({ ok: false, error: 'Permission denied for Website Settings.' });
      return;
    }
    if (touchesStructure && !hasAdminPermission(req.adminSession!, 'structure') && !hasAdminPermission(req.adminSession!, 'settings')) {
      res.status(403).json({ ok: false, error: 'Permission denied for Pages & Section Structure.' });
      return;
    }
    if (!touchesSettings && !touchesStructure && !hasAdminPermission(req.adminSession!, 'settings')) {
      res.status(403).json({ ok: false, error: 'Permission denied for Website Settings.' });
      return;
    }

    const auditModule: AdminPermission = touchesSettings ? 'settings' : 'structure';
    try {
      const updated = updateSiteSettings(body);
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: auditModule,
        action: touchesSettings
          ? 'Updated website settings'
          : 'Updated page/section structure or navigation',
      });
      res.json({ ok: true, settings: updated });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to save site settings.' });
    }
  });

  app.post('/api/admin/settings/reset', adminActionLimiter, requireAdmin, requirePerm('settings'), (req: AdminRequest, res) => {
    const settings = resetSiteSettings();
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'settings',
      action: 'Reset website settings to defaults',
    });
    res.json({ ok: true, settings });
  });

  // CMS Articles CRUD
  app.post('/api/admin/articles', adminActionLimiter, requireAdmin, requirePerm('content'), (req: AdminRequest, res) => {
    try {
      const article = createCmsArticle(req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'content',
        action: `Created article (${article.status})`,
        target: article.title,
      });
      res.status(201).json({ ok: true, article });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to create article.' });
    }
  });

  app.patch('/api/admin/articles/:id', adminActionLimiter, requireAdmin, requirePerm('content'), (req: AdminRequest, res) => {
    const updated = updateCmsArticle(sanitizeString(req.params.id, 80), req.body ?? {});
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Article not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'content',
      action: req.body?.restore ? 'Restored deleted article' : 'Updated article',
      target: updated.title,
    });
    res.json({ ok: true, article: updated });
  });

  app.delete('/api/admin/articles/:id', adminActionLimiter, requireAdmin, requirePerm('content'), (req: AdminRequest, res) => {
    const permanent = req.query.permanent === 'true';
    const ok = deleteCmsArticle(sanitizeString(req.params.id, 80), permanent);
    if (ok) {
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'content',
        action: permanent ? 'Permanently deleted article' : 'Moved article to trash',
        target: sanitizeString(req.params.id, 80),
      });
    }
    res.status(ok ? 200 : 404).json({ ok });
  });

  // News Bulletins CRUD
  app.post('/api/admin/bulletins', adminActionLimiter, requireAdmin, requirePerm('news'), (req: AdminRequest, res) => {
    try {
      const bulletin = createCustomBulletin(req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'news',
        action: 'Created news bulletin',
        target: bulletin.title,
      });
      res.status(201).json({ ok: true, bulletin });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to publish bulletin.' });
    }
  });

  app.patch('/api/admin/bulletins/:id', adminActionLimiter, requireAdmin, requirePerm('news'), (req: AdminRequest, res) => {
    const updated = updateCustomBulletin(sanitizeString(req.params.id, 80), req.body ?? {});
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Bulletin not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'news',
      action: 'Updated news bulletin',
      target: updated.title,
    });
    res.json({ ok: true, bulletin: updated });
  });

  app.delete('/api/admin/bulletins/:id', adminActionLimiter, requireAdmin, requirePerm('news'), (req: AdminRequest, res) => {
    const ok = deleteCustomBulletin(sanitizeString(req.params.id, 80));
    if (ok) {
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'news',
        action: 'Deleted news bulletin',
        target: sanitizeString(req.params.id, 80),
      });
    }
    res.status(ok ? 200 : 404).json({ ok });
  });

  // Scoped Announcements CRUD
  app.post('/api/admin/announcements', adminActionLimiter, requireAdmin, requirePerm('announcements'), (req: AdminRequest, res) => {
    try {
      const announcement = createScopedAnnouncement(req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'announcements',
        action: `Created ${announcement.targetSection} announcement`,
        target: announcement.title,
      });
      res.status(201).json({ ok: true, announcement });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to create announcement.' });
    }
  });

  app.patch('/api/admin/announcements/:id', adminActionLimiter, requireAdmin, requirePerm('announcements'), (req: AdminRequest, res) => {
    const updated = updateScopedAnnouncement(sanitizeString(req.params.id, 80), req.body ?? {});
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Announcement not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'announcements',
      action: 'Updated announcement',
      target: updated.title,
    });
    res.json({ ok: true, announcement: updated });
  });

  app.delete('/api/admin/announcements/:id', adminActionLimiter, requireAdmin, requirePerm('announcements'), (req: AdminRequest, res) => {
    const ok = deleteScopedAnnouncement(sanitizeString(req.params.id, 80));
    if (ok) {
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'announcements',
        action: 'Deleted announcement',
        target: sanitizeString(req.params.id, 80),
      });
    }
    res.status(ok ? 200 : 404).json({ ok });
  });

  // Market Controls
  app.put('/api/admin/markets/controls', adminActionLimiter, requireAdmin, requirePerm('markets'), (req: AdminRequest, res) => {
    try {
      const marketControls = updateMarketControls(req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'markets',
        action: 'Updated market category controls & display preferences',
      });
      res.json({ ok: true, marketControls });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to save market controls.' });
    }
  });

  // Media Library Upload, Update/Replace, Delete
  app.post('/api/admin/media/upload', adminActionLimiter, requireAdmin, requirePerm('media'), (req: AdminRequest, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const saved = saveUploadedMediaDataUrl(dataUrl);
      const validCategories = ['Banner', 'Market Poster', 'News Image', 'Promotional', 'Article Cover', 'General'] as const;
      const category = validCategories.includes(req.body?.category) ? req.body.category : 'General';
      const asset = addMediaAsset({
        title: req.body?.title,
        altText: req.body?.altText,
        category,
        url: saved.publicUrl,
        mimeType: saved.mimeType,
        bytes: saved.bytes,
        uploadedBy: req.adminSession!.email,
      });
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'media',
        action: `Uploaded media (${category})`,
        target: asset.title,
      });
      res.status(201).json({ ok: true, asset });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to upload media.' });
    }
  });

  app.patch('/api/admin/media/:id', adminActionLimiter, requireAdmin, requirePerm('media'), (req: AdminRequest, res) => {
    try {
      let replacement: { publicUrl: string; mimeType: string; bytes: number } | null = null;
      if (typeof req.body?.dataUrl === 'string' && req.body.dataUrl.startsWith('data:')) {
        const saved = saveUploadedMediaDataUrl(req.body.dataUrl);
        replacement = { publicUrl: saved.publicUrl, mimeType: saved.mimeType, bytes: saved.bytes };
      }
      const asset = updateMediaAsset(sanitizeString(req.params.id, 80), {
        title: req.body?.title,
        altText: req.body?.altText,
        category: req.body?.category,
        url: replacement?.publicUrl,
        mimeType: replacement?.mimeType,
        bytes: replacement?.bytes,
      });
      if (!asset) {
        res.status(404).json({ ok: false, error: 'Media asset not found.' });
        return;
      }
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'media',
        action: replacement ? 'Replaced media file & metadata' : 'Updated media metadata',
        target: asset.title,
      });
      res.json({ ok: true, asset });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to update media.' });
    }
  });

  app.delete('/api/admin/media/:id', adminActionLimiter, requireAdmin, requirePerm('media'), (req: AdminRequest, res) => {
    const ok = deleteMediaAsset(sanitizeString(req.params.id, 80));
    if (ok) {
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'media',
        action: 'Deleted media asset',
        target: sanitizeString(req.params.id, 80),
      });
    }
    res.status(ok ? 200 : 404).json({ ok });
  });

  // AI Control Center
  app.put('/api/admin/ai', adminActionLimiter, requireAdmin, requirePerm('ai'), (req: AdminRequest, res) => {
    const aiConfig = updateAiControlSettings(req.body ?? {});
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'ai',
      action: `Updated AI controls (enabled=${aiConfig.enabled}, model=${aiConfig.model})`,
    });
    res.json({ ok: true, aiConfig });
  });

  // Integrations Health & Live Connection Test
  app.patch('/api/admin/integrations/:id', adminActionLimiter, requireAdmin, requirePerm('integrations'), (req: AdminRequest, res) => {
    const providerId = sanitizeString(req.params.id, 60);
    const enabled = Boolean(req.body?.enabled);
    const updated = setProviderEnabled(providerId, enabled);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Integration provider not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'integrations',
      action: `${enabled ? 'Enabled' : 'Disabled'} integration`,
      target: updated.name,
    });
    res.json({ ok: true, provider: updated });
  });

  app.post('/api/admin/integrations/:id/test', adminActionLimiter, requireAdmin, requirePerm('integrations'), asyncRoute(async (req: AdminRequest, res) => {
    const id = sanitizeString(req.params.id, 60);
    const started = Date.now();
    let ok = false;
    let detail = '';

    try {
      if (id === 'open_meteo') {
        const w = await fetchWeatherData({ city: 'Faisalabad' });
        ok = Boolean(w?.current);
        detail = `Fetched ${w.city.name} weather (${w.current ? `${w.current.temperature}°C` : 'n/a'})`;
      } else if (id === 'yahoo_finance') {
        const m = await fetchMarketsData();
        ok = m.quotes.length > 0;
        detail = `Fetched ${m.quotes.length} market quotes`;
      } else if (id === 'exchangerate_api') {
        const fx = await fetchCurrencyRates('USD');
        ok = Object.keys(fx.rates).length > 5;
        detail = `Fetched ${Object.keys(fx.rates).length} currency rates`;
      } else if (id === 'frankfurter_ecb') {
        const hist = await fetchCurrencyHistory('USD', 'EUR');
        ok = hist.series.length > 0;
        detail = `Fetched ${hist.series.length} ECB historical points`;
      } else if (id === 'news_rss') {
        const news = await fetchNewsFeed('All');
        ok = news.items.length > 0;
        detail = `Loaded ${news.items.length} headlines`;
      } else if (id === 'espncricinfo') {
        const s = await fetchSportsCenter();
        ok = s.liveScores.length > 0 || s.cricketNews.length > 0;
        detail = `Loaded ${s.liveScores.length} cricket matches`;
      } else if (id === 'usgs_gdacs') {
        const e = await fetchEmergencyIncidents();
        ok = Array.isArray(e.items);
        detail = `Loaded ${e.items.length} alerts`;
      } else if (id === 'jobs_portals') {
        const j = await fetchJobsFeed();
        ok = j.items.length > 0;
        detail = `Loaded ${j.items.length} job listings`;
      } else if (id === 'knowledge_quiz') {
        const k = await fetchKnowledgeHub();
        ok = Boolean(k.onThisDay?.length || k.knowledgeOfTheDay);
        detail = 'Knowledge Hub responded normally';
      } else if (id === 'adsb_flights') {
        const f = await fetchFlightsFeed('Pakistan', '');
        ok = Array.isArray(f.aircraft);
        detail = `Loaded ${f.aircraft.length} aircraft positions`;
      } else if (id === 'gemini_ai') {
        const configured = Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
        ok = configured;
        detail = configured ? 'GEMINI_API_KEY is present in server secrets.' : 'GEMINI_API_KEY is not configured.';
      } else if (id === 'outbound_mail') {
        const configured = Boolean(process.env.RESEND_API_KEY?.trim() || process.env.CONTACT_WEBHOOK_URL?.trim());
        ok = configured;
        detail = configured ? 'Mail/Webhook transport is configured.' : 'RESEND_API_KEY and CONTACT_WEBHOOK_URL are not configured.';
      } else {
        res.status(404).json({ ok: false, error: 'Unknown provider.' });
        return;
      }
    } catch (err) {
      ok = false;
      detail = err instanceof Error ? err.message : 'Connection failed.';
    }

    const latencyMs = Date.now() - started;
    recordProviderCall(id, ok, latencyMs, ok ? undefined : detail);
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'integrations',
      action: `Tested ${id} (${ok ? 'healthy' : 'error'})`,
      details: detail,
    });
    res.json({ ok, latencyMs, detail, telemetry: getTelemetrySnapshot() });
  }));

  // SEO Management
  app.put('/api/admin/seo', adminActionLimiter, requireAdmin, requirePerm('seo'), (req: AdminRequest, res) => {
    const seoConfig = updateSeoControlSettings(req.body ?? {});
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'seo',
      action: 'Updated SEO configuration & indexing policy',
    });
    res.json({ ok: true, seoConfig });
  });

  // Advertisements & Monetization
  app.put('/api/admin/ads', adminActionLimiter, requireAdmin, requirePerm('ads'), (req: AdminRequest, res) => {
    const adConfig = updateAdControlSettings(req.body ?? {});
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'ads',
      action: `Updated ad controls (adsEnabled=${adConfig.adsEnabled})`,
    });
    res.json({ ok: true, adConfig });
  });

  // Public Users Management (Suspend / Reactivate)
  app.patch('/api/admin/users/:id', adminActionLimiter, requireAdmin, requirePerm('users'), (req: AdminRequest, res) => {
    const status = req.body?.status === 'suspended' ? 'suspended' : 'active';
    const reason = typeof req.body?.reason === 'string' ? req.body.reason : undefined;
    const user = updatePublicUserStatus(sanitizeString(req.params.id, 80), status, reason);
    if (!user) {
      res.status(404).json({ ok: false, error: 'User account not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'users',
      action: status === 'suspended' ? 'Suspended user account' : 'Reactivated user account',
      target: user.email,
      details: reason,
    });
    res.json({ ok: true, user });
  });

  // Staff & RBAC Management (Strictly Super Admin Only)
  app.post('/api/admin/staff', adminActionLimiter, requireAdmin, requireSuperAdmin, (req: AdminRequest, res) => {
    try {
      const staff = createStaffAccount(req.adminSession!.role, req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'staff',
        action: `Created ${staff.role} staff account`,
        target: staff.email,
      });
      res.status(201).json({ ok: true, staff });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to create staff account.' });
    }
  });

  app.patch('/api/admin/staff/:id', adminActionLimiter, requireAdmin, requireSuperAdmin, (req: AdminRequest, res) => {
    try {
      const staff = updateStaffAccount(
        req.adminSession!.staffId,
        req.adminSession!.role,
        sanitizeString(req.params.id, 80),
        req.body ?? {},
      );
      if (!staff) {
        res.status(404).json({ ok: false, error: 'Staff account not found.' });
        return;
      }
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'staff',
        action: `Updated staff role/status (${staff.role}, ${staff.status})`,
        target: staff.email,
      });
      res.json({ ok: true, staff });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to update staff account.' });
    }
  });

  app.delete('/api/admin/staff/:id', adminActionLimiter, requireAdmin, requireSuperAdmin, (req: AdminRequest, res) => {
    try {
      const ok = deleteStaffAccount(req.adminSession!.staffId, req.adminSession!.role, sanitizeString(req.params.id, 80));
      if (ok) {
        appendAuditLog({
          actorId: req.adminSession!.staffId,
          actorEmail: req.adminSession!.email,
          actorRole: req.adminSession!.role,
          module: 'staff',
          action: 'Removed staff account',
          target: sanitizeString(req.params.id, 80),
        });
      }
      res.status(ok ? 200 : 404).json({ ok });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to delete staff account.' });
    }
  });

  // Security Sessions Management
  app.post('/api/admin/sessions/:id/revoke', adminActionLimiter, requireAdmin, requirePerm('security'), (req: AdminRequest, res) => {
    const sid = sanitizeString(req.params.id, 100);
    if (sid === req.adminSession?.sessionId) {
      res.status(400).json({ ok: false, error: 'Use Sign Out to end your own active session.' });
      return;
    }
    const ok = revokeSessionById(sid);
    if (ok) {
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'security',
        action: 'Revoked active session',
        target: sid,
      });
    }
    res.json({ ok, activeSessions: listActiveSessions() });
  });

  // Support Inbox & Moderation Reports
  app.patch('/api/admin/contacts/:id', adminActionLimiter, requireAdmin, requirePerm('support'), (req: AdminRequest, res) => {
    const allowed = ['unread', 'in_review', 'resolved', 'spam'] as const;
    const status = allowed.includes(req.body?.status) ? req.body.status : 'resolved';
    const updated = updateContactMessageStatus(
      sanitizeString(req.params.id, 80),
      status,
      typeof req.body?.adminNote === 'string' ? req.body.adminNote : undefined,
    );
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Contact message not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'support',
      action: `Marked contact ${status}`,
      target: updated.subject,
    });
    res.json({ ok: true, contact: updated });
  });

  app.delete('/api/admin/contacts/:id', adminActionLimiter, requireAdmin, requirePerm('support'), (req: AdminRequest, res) => {
    const ok = deleteContactMessage(sanitizeString(req.params.id, 80));
    res.status(ok ? 200 : 404).json({ ok });
  });

  app.patch('/api/admin/reports/:id', adminActionLimiter, requireAdmin, requirePerm('support'), (req: AdminRequest, res) => {
    const updated = updateModerationReport(sanitizeString(req.params.id, 80), req.adminSession!.email, {
      status: req.body?.status,
      moderationNote: req.body?.moderationNote,
    });
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Report not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'support',
      action: `Moderation report ${updated.status}`,
      target: updated.targetLabel,
    });
    res.json({ ok: true, report: updated });
  });

  app.delete('/api/admin/reports/:id', adminActionLimiter, requireAdmin, requirePerm('support'), (req: AdminRequest, res) => {
    const ok = deleteModerationReport(sanitizeString(req.params.id, 80));
    res.status(ok ? 200 : 404).json({ ok });
  });

  // Database Health, Backup & Restore (Backup requires database perm; Restore strictly Super Admin)
  app.get('/api/admin/database', adminActionLimiter, requireAdmin, requirePerm('database'), (_req, res) => {
    res.json({ ok: true, database: getDatabaseHealthStats() });
  });

  app.post('/api/admin/database/backup', adminActionLimiter, requireAdmin, requirePerm('database'), (req: AdminRequest, res) => {
    try {
      const backup = createDatabaseBackup(req.adminSession!.email);
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'database',
        action: 'Created database backup snapshot',
        target: backup.filename,
      });
      res.status(201).json({ ok: true, backup, database: getDatabaseHealthStats() });
    } catch (err) {
      res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Backup failed.' });
    }
  });

  app.get('/api/admin/database/backups/:filename/download', adminActionLimiter, requireAdmin, requirePerm('database'), (req, res) => {
    const filename = sanitizeString(req.params.filename, 120);
    const raw = readDatabaseBackupFile(filename);
    if (!raw) {
      res.status(404).json({ ok: false, error: 'Backup file not found.' });
      return;
    }
    const safeDownloadName = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.send(raw);
  });

  app.post('/api/admin/database/restore', adminActionLimiter, requireAdmin, requireSuperAdmin, (req: AdminRequest, res) => {
    const filename = sanitizeString(req.body?.filename, 120);
    const confirmText = typeof req.body?.confirmText === 'string' ? req.body.confirmText.trim() : '';
    if (confirmText !== 'RESTORE') {
      res.status(400).json({ ok: false, error: 'Type RESTORE to confirm database snapshot restoration.' });
      return;
    }
    const result = restoreDatabaseBackup(filename, req.adminSession!.email);
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    clearDataCaches();
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'database',
      action: 'Restored database from snapshot',
      target: filename,
    });
    res.json({ ok: true, database: getDatabaseHealthStats() });
  });

  app.put('/api/admin/database/backup-policy', adminActionLimiter, requireAdmin, requirePerm('database'), (req: AdminRequest, res) => {
    const policy = updateBackupPolicySettings(req.body ?? {});
    updateAutomationJobConfig('job_auto_backup', {
      enabled: policy.enabled,
      intervalMinutes: policy.frequency === 'weekly' ? 7 * 1440 : 1440,
    });
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'database',
      action: `Updated backup policy (${policy.frequency}, retention=${policy.retentionDays}d, enabled=${policy.enabled})`,
    });
    res.json({ ok: true, backupPolicy: policy, database: getDatabaseHealthStats() });
  });

  app.post('/api/admin/database/backups/:filename/verify', adminActionLimiter, requireAdmin, requirePerm('database'), (req: AdminRequest, res) => {
    const filename = sanitizeString(req.params.filename, 120);
    const result = verifyDatabaseBackup(filename, req.adminSession!.email);
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'database',
      action: `Verified backup snapshot (${result.ok ? 'valid' : 'failed'})`,
      target: filename,
    });
    res.status(result.ok ? 200 : 400).json({ ...result, database: getDatabaseHealthStats() });
  });

  // Persistent Automation, Sources & News Verification Center
  app.get('/api/admin/automation', adminActionLimiter, requireAdmin, requirePerm('automation'), (_req, res) => {
    res.json({ ok: true, automation: getAutomationDashboardState() });
  });

  app.patch('/api/admin/automation/jobs/:id', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    const jobId = sanitizeString(req.params.id, 60);
    const job = updateAutomationJobConfig(jobId, {
      enabled: typeof req.body?.enabled === 'boolean' ? req.body.enabled : undefined,
      intervalMinutes: req.body?.intervalMinutes !== undefined ? Number(req.body.intervalMinutes) : undefined,
    });
    if (!job) {
      res.status(404).json({ ok: false, error: 'Automation job not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'automation',
      action: `Updated job ${job.id} (enabled=${job.enabled}, interval=${job.intervalMinutes}m)`,
    });
    res.json({ ok: true, job, automation: getAutomationDashboardState() });
  });

  app.post('/api/admin/automation/jobs/:id/run', adminActionLimiter, requireAdmin, requirePerm('automation'), asyncRoute(async (req: AdminRequest, res) => {
    const jobId = sanitizeString(req.params.id, 60);
    const result = await runAutomationJobById(jobId, 'manual');
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'automation',
      action: `Executed job ${jobId} (${result.ok ? 'success' : 'error'})`,
      details: result.summary,
    });
    res.json({ ok: result.ok, result, automation: getAutomationDashboardState() });
  }));

  app.post('/api/admin/automation/sources', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    try {
      const source = addAutomationSource(req.body ?? {});
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'automation',
        action: `Added news source (${source.approvalStatus})`,
        target: source.name,
      });
      res.status(201).json({ ok: true, source, automation: getAutomationDashboardState() });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to add source.' });
    }
  });

  app.patch('/api/admin/automation/sources/:id', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    try {
      const updated = updateAutomationSource(sanitizeString(req.params.id, 80), req.body ?? {});
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Source not found.' });
        return;
      }
      appendAuditLog({
        actorId: req.adminSession!.staffId,
        actorEmail: req.adminSession!.email,
        actorRole: req.adminSession!.role,
        module: 'automation',
        action: `Updated source (${updated.approvalStatus}, enabled=${updated.enabled})`,
        target: updated.name,
      });
      res.json({ ok: true, source: updated, automation: getAutomationDashboardState() });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to update source.' });
    }
  });

  app.patch('/api/admin/automation/news/:id', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    const updated = moderateArchivedNewsItem(
      sanitizeString(req.params.id, 80),
      req.adminSession!.email,
      req.body ?? {},
    );
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Archived news story not found.' });
      return;
    }
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'automation',
      action: `Moderated archived story (${updated.verificationStatus} / ${updated.publishState})`,
      target: updated.headline,
    });
    res.json({ ok: true, item: updated, automation: getAutomationDashboardState() });
  });

  app.put('/api/admin/automation/policies', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    const incoming = Array.isArray(req.body?.policies) ? req.body.policies : [];
    const policies = updatePublishPolicies(incoming);
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'automation',
      action: 'Updated category auto-publish verification policies',
    });
    res.json({ ok: true, policies, automation: getAutomationDashboardState() });
  });

  app.patch('/api/admin/automation/anomalies/:id', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    const status = req.body?.status;
    const updated = updateAnomalyStatus(sanitizeString(req.params.id, 80), status);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Anomaly not found.' });
      return;
    }
    res.json({ ok: true, anomaly: updated, automation: getAutomationDashboardState() });
  });

  app.patch('/api/admin/automation/suggestions/:id', adminActionLimiter, requireAdmin, requirePerm('automation'), (req: AdminRequest, res) => {
    const status = req.body?.status;
    const updated = updateSuggestionStatus(sanitizeString(req.params.id, 80), status);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Suggestion not found.' });
      return;
    }
    res.json({ ok: true, suggestion: updated, automation: getAutomationDashboardState() });
  });

  // Cache & Alerts Control
  app.post('/api/admin/cache/refresh', adminActionLimiter, requireAdmin, requirePerm('integrations'), (req: AdminRequest, res) => {
    const status = clearDataCaches();
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'integrations',
      action: 'Cleared server API caches',
    });
    res.json({ ok: true, ...status });
  });

  app.post('/api/admin/alerts/check', adminActionLimiter, requireAdmin, requirePerm('markets'), asyncRoute(async (req: AdminRequest, res) => {
    const result = await runScheduledAlertCheck();
    appendAuditLog({
      actorId: req.adminSession!.staffId,
      actorEmail: req.adminSession!.email,
      actorRole: req.adminSession!.role,
      module: 'markets',
      action: 'Ran manual price alert evaluation',
    });
    res.json({ ok: true, ...result });
  }));

  app.patch('/api/admin/alerts/:id', adminActionLimiter, requireAdmin, requirePerm('markets'), (req, res) => {
    const updated = updatePriceAlert(sanitizeString(req.params.id, 60), {
      active: typeof req.body?.active === 'boolean' ? req.body.active : undefined,
      targetValue: req.body?.targetValue !== undefined ? Number(req.body.targetValue) : undefined,
      condition: req.body?.condition,
    });
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Alert not found.' });
      return;
    }
    res.json({ ok: true, alert: updated });
  });

  app.delete('/api/admin/alerts/:id', adminActionLimiter, requireAdmin, requirePerm('markets'), (req, res) => {
    const ok = deletePriceAlert(sanitizeString(req.params.id, 60));
    res.status(ok ? 200 : 404).json({ ok });
  });

  // Dynamic SEO: robots.txt & sitemap.xml controlled from Admin SEO Center
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getSafeBaseUrl(req);
    const seo = getSeoControlSettings();
    res.type('text/plain');
    if (!seo.indexingEnabled) {
      res.send(`User-agent: *\nDisallow: /\n`);
      return;
    }
    const disallows = seo.robotsDisallowPaths
      .filter((p) => p.startsWith('/'))
      .map((p) => `Disallow: ${p}`)
      .join('\n');
    const sitemapLine = seo.sitemapEnabled ? `\nSitemap: ${baseUrl}/sitemap.xml\n` : '\n';
    res.send(`User-agent: *\nAllow: /\n${disallows}${sitemapLine}`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const seo = getSeoControlSettings();
    if (!seo.sitemapEnabled) {
      res.status(404).type('text/plain').send('Sitemap disabled by administrator.');
      return;
    }
    const baseUrl = getSafeBaseUrl(req);
    const lastmod = new Date().toISOString().slice(0, 10);
    const { cmsArticles } = getPublicSiteConfig();

    const routePaths = Array.from(
      new Set([
        ...STATIC_ROUTES,
        ...cmsArticles.map((a) => `/articles/${a.slug}`),
        ...ARTICLES.map((a) => `/articles/${a.slug}`),
      ]),
    ).filter((r) => !seo.routeOverrides?.[r]?.noIndex);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routePaths
      .map((r) => {
        const changefreq =
          r === '/privacy' || r === '/terms'
            ? 'monthly'
            : r.startsWith('/articles') || r === '/tools' || r === '/about' || r === '/contact' || r === '/knowledge'
              ? 'weekly'
              : 'hourly';
        return `  <url>\n    <loc>${escapeXml(`${baseUrl}${r}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n  </url>`;
      })
      .join('\n')}\n</urlset>`;
    res.type('application/xml');
    res.send(xml);
  });

  // Weather endpoints
  app.get('/api/weather/search', asyncRoute(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const results = await searchWeatherCities(q);
    res.json({ results });
  }));

  app.get('/api/weather/reverse', asyncRoute(async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
      return;
    }
    const city = await reverseGeocodeCoords(lat, lon);
    res.json({ city });
  }));

  app.get('/api/weather', asyncRoute(async (req, res) => {
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 80) : undefined;
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : undefined;
    const timezone = typeof req.query.timezone === 'string' ? req.query.timezone.slice(0, 60) : undefined;
    const lat = typeof req.query.lat === 'string' && req.query.lat !== '' ? Number(req.query.lat) : undefined;
    const lon = typeof req.query.lon === 'string' && req.query.lon !== '' ? Number(req.query.lon) : undefined;

    const data = await fetchWeatherData({ city, country, lat, lon, timezone });
    res.json(data);
  }));

  // Currency endpoints
  app.get('/api/currency', asyncRoute(async (req, res) => {
    const base = typeof req.query.base === 'string' ? req.query.base : 'USD';
    const data = await fetchCurrencyRates(base);
    res.json(data);
  }));

  app.get('/api/currency/history', asyncRoute(async (req, res) => {
    const from = typeof req.query.from === 'string' ? req.query.from : 'USD';
    const to = typeof req.query.to === 'string' ? req.query.to : 'EUR';
    const data = await fetchCurrencyHistory(from, to);
    res.json(data);
  }));

  // Markets & commodities endpoints
  app.get('/api/markets', asyncRoute(async (_req, res) => {
    const data = await fetchMarketsData();
    res.json(data);
  }));

  app.get('/api/markets/produce', asyncRoute(async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 60) : 'Pakistan';
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 60) : 'Lahore';
    const data = await fetchProduceMarket(country, city);
    res.json(data);
  }));

  app.get('/api/markets/history', asyncRoute(async (req, res) => {
    const symbol = typeof req.query.symbol === 'string' ? req.query.symbol : '';
    const range = typeof req.query.range === 'string' ? req.query.range : '1M';
    if (!symbol) {
      res.status(400).json({ error: 'Symbol query parameter is required.' });
      return;
    }
    const data = await fetchMarketHistory(symbol, range);
    res.json(data);
  }));

  // Company public stock quotes endpoint
  app.get('/api/companies/quotes', asyncRoute(async (req, res) => {
    const raw = typeof req.query.tickers === 'string' ? req.query.tickers : 'AAPL,MSFT,NVDA,AMZN,TM,SHOP,MEBL.KA,SYS.KA';
    const tickers = raw.split(',').map((t) => t.trim()).filter(Boolean);
    const quotes = await fetchQuotesForTickers(tickers);
    res.json({ quotes, lastUpdated: new Date().toISOString() });
  }));

  // News feed endpoint (supports category, query, region, dateRange)
  app.get('/api/news', asyncRoute(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const dateRange = typeof req.query.date === 'string' ? req.query.date : undefined;
    const data = await fetchNewsFeed(category, q, region, dateRange);

    const enrichedItems = getVerificationEnrichmentForLiveNews(data.items);

    const { bulletins } = getPublicSiteConfig();
    const mappedBulletins = bulletins
      .filter((b) => {
        if (category && category !== 'All' && category !== 'Breaking' && b.category.toLowerCase() !== category.toLowerCase()) {
          return false;
        }
        if (category === 'Breaking' && !b.isBreaking) return false;
        if (q) {
          const ql = q.toLowerCase();
          if (!`${b.title} ${b.summary} ${b.category} ${b.country}`.toLowerCase().includes(ql)) return false;
        }
        return true;
      })
      .map((b) => ({
        id: b.id,
        title: b.title,
        summary: b.summary,
        category: b.category,
        country: b.country,
        location: b.country,
        publishedAt: b.publishedAt,
        sourceName: b.sourceName || 'ZI Daily Life Helper Desk',
        url: b.url || '/news',
        imageUrl: b.imageUrl,
        isIllustrativeVisual: !b.imageUrl,
        isBreaking: b.isBreaking,
        featured: b.featured,
        badge: b.featured ? 'Featured Bulletin' : 'Editorial Bulletin',
        verificationStatus: 'OFFICIAL SOURCE' as const,
        supportingSourcesCount: 1,
      }));

    res.json({
      ...data,
      items: mappedBulletins.length > 0 ? [...mappedBulletins, ...enrichedItems] : enrichedItems,
    });
  }));

  // Public Daily Briefings & Historical Archive Intelligence endpoints
  app.get('/api/briefings', (req, res) => {
    const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 7));
    res.json(getLatestDailyBriefings(limit));
  });

  app.get('/api/archive/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? sanitizeString(req.query.q, 120) : undefined;
    const date = typeof req.query.date === 'string' ? sanitizeString(req.query.date, 20) : undefined;
    const rawRange = typeof req.query.range === 'string' ? req.query.range : 'all';
    const range = (['all', 'today', 'yesterday', '7d', '30d'].includes(rawRange) ? rawRange : 'all') as
      | 'all'
      | 'today'
      | 'yesterday'
      | '7d'
      | '30d';
    const category = typeof req.query.category === 'string' ? sanitizeString(req.query.category, 60) : undefined;
    const country = typeof req.query.country === 'string' ? sanitizeString(req.query.country, 60) : undefined;
    const verification = typeof req.query.verification === 'string' ? sanitizeString(req.query.verification, 30) : undefined;
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 30));

    res.json(searchHistoricalArchive({ q, date, range, category, country, verification, limit }));
  });

  app.post('/api/archive/ask', aiLimiter, asyncRoute(async (req, res) => {
    const question = typeof req.body?.question === 'string' ? sanitizeString(req.body.question, 500) : '';
    const date = typeof req.body?.date === 'string' ? sanitizeString(req.body.date, 20) : undefined;
    const country = typeof req.body?.country === 'string' ? sanitizeString(req.body.country, 60) : undefined;
    const category = typeof req.body?.category === 'string' ? sanitizeString(req.body.category, 60) : undefined;
    const result = await answerHistoricalArchiveQuestion({ question, date, country, category });
    res.status(result.ok ? 200 : 400).json(result);
  }));

  // Emergencies & accidents endpoint
  app.get('/api/emergencies', asyncRoute(async (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;
    const data = await fetchEmergencyIncidents(region, type);
    res.json(data);
  }));

  // Cricket & International Sports Center endpoint
  app.get('/api/sports', asyncRoute(async (_req, res) => {
    const data = await fetchSportsCenter();
    res.json(data);
  }));

  // Jobs & Career Opportunities endpoint
  app.get('/api/jobs', asyncRoute(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = await fetchJobsFeed(category, region, q);
    res.json(data);
  }));

  // Trending Around the World endpoint
  app.get('/api/trending', asyncRoute(async (_req, res) => {
    const data = await fetchTrendingGlobal();
    res.json(data);
  }));

  // Manual cache refresh (cooldown + rate-limit guarded)
  app.post('/api/cache/refresh', refreshLimiter, (_req, res) => {
    const status = clearDataCaches();
    res.json(status);
  });

  // Homepage aggregated snapshot (strictly respects showOnHomepage vs News Page separation!)
  app.get('/api/snapshot', asyncRoute(async (req, res) => {
    const city = typeof req.query.city === 'string' ? req.query.city : 'Faisalabad';
    const lat = typeof req.query.lat === 'string' && req.query.lat !== '' ? Number(req.query.lat) : undefined;
    const lon = typeof req.query.lon === 'string' && req.query.lon !== '' ? Number(req.query.lon) : undefined;

    const [weather, markets, currency, news, trending, emergencies, sports, jobs] = await Promise.all([
      fetchWeatherData({ city, lat, lon }),
      fetchMarketsData(),
      fetchCurrencyRates('USD'),
      fetchNewsFeed('All'),
      fetchTrendingGlobal(),
      fetchEmergencyIncidents(),
      fetchSportsCenter(),
      fetchJobsFeed(),
    ]);

    const { bulletins } = getPublicSiteConfig();
    const adminBulletins = bulletins
      .filter((b) => b.showOnHomepage !== false)
      .map((b) => ({
        id: b.id,
        title: b.title,
        summary: b.summary,
        category: b.category,
        country: b.country,
        location: b.country,
        publishedAt: b.publishedAt,
        sourceName: b.sourceName || 'ZI Daily Life Helper Desk',
        url: b.url || '/news',
        imageUrl: b.imageUrl,
        isIllustrativeVisual: !b.imageUrl,
        isBreaking: b.isBreaking,
        featured: b.featured,
        badge: b.featured ? 'Featured Bulletin' : 'Editorial Bulletin',
      }));
    const mergedNews = [...adminBulletins, ...news.items];

    const breakingNews = mergedNews.filter((n) => n.isBreaking).slice(0, 6);
    const pakistanNews = mergedNews.filter((n) => n.category === 'Pakistan' || n.country === 'Pakistan').slice(0, 4);
    const worldNews = mergedNews.filter((n) => n.category === 'World' || n.category === 'International Politics').slice(0, 4);
    const techAiNews = mergedNews.filter((n) => n.category === 'Technology' || n.category === 'AI').slice(0, 4);
    const entertainmentNews = mergedNews.filter((n) => n.category === 'Entertainment').slice(0, 4);

    res.json({
      weather,
      markets,
      currency,
      topNews: mergedNews.slice(0, 6),
      breakingNews,
      pakistanNews,
      worldNews,
      techAiNews,
      entertainmentNews,
      trending: trending.items.slice(0, 6),
      emergencies: emergencies.items.slice(0, 4),
      sportsScores: sports.liveScores.slice(0, 4),
      cricketNews: sports.cricketNews.slice(0, 3),
      latestJobs: jobs.items.slice(0, 4),
      newsStatus: news.dataMode,
      newsSource: news.sourceSummary,
      generatedAt: new Date().toISOString(),
    });
  }));

  // AI Daily Assistant (Gemini server-side + Search Grounding)
  app.post('/api/ai/chat', aiLimiter, asyncRoute(async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, 4000) : '';
    const language =
      req.body?.language === 'Urdu' || req.body?.language === 'Roman Urdu' || req.body?.language === 'English'
        ? req.body.language
        : 'Auto';
    const taskMode = typeof req.body?.taskMode === 'string' ? sanitizeString(req.body.taskMode, 80) : undefined;
    const includeLiveContext = req.body?.includeLiveContext !== false;
    const city = typeof req.body?.city === 'string' ? sanitizeString(req.body.city, 60) : 'Faisalabad';
    const country = typeof req.body?.country === 'string' ? sanitizeString(req.body.country, 60) : 'Pakistan';
    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-8)
          .filter(
            (h: unknown): h is { role: 'user' | 'assistant'; text: string } =>
              Boolean(h) &&
              typeof h === 'object' &&
              ((h as { role?: string }).role === 'user' || (h as { role?: string }).role === 'assistant') &&
              typeof (h as { text?: unknown }).text === 'string',
          )
      : [];

    const result = await runAiAssistantChat({
      message,
      history,
      language,
      taskMode,
      includeLiveContext,
      city,
      country,
    });
    res.status(result.ok ? 200 : 400).json(result);
  }));

  // World Explorer endpoints
  app.get('/api/world/countries', asyncRoute(async (_req, res) => {
    const data = await fetchWorldCountries();
    res.json(data);
  }));

  app.get('/api/world/summary', asyncRoute(async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : '';
    const extract = await fetchCountryWikipediaSummary(country);
    res.json({ country, extract });
  }));

  // Global Events & Calendar endpoint
  app.get('/api/events', asyncRoute(async (req, res) => {
    const countryCode = typeof req.query.country === 'string' ? req.query.country.slice(0, 8) : 'ALL';
    const year = Number(req.query.year) || new Date().getFullYear();
    const safeYear = year >= 2020 && year <= 2030 ? year : new Date().getFullYear();
    const data = await fetchGlobalEvents(countryCode, safeYear);
    res.json(data);
  }));

  // Knowledge Hub & Daily Quiz endpoints
  app.get('/api/knowledge', asyncRoute(async (_req, res) => {
    const data = await fetchKnowledgeHub();
    res.json(data);
  }));

  app.get('/api/quiz', asyncRoute(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.slice(0, 50) : 'All';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.slice(0, 20) : 'medium';
    const data = await fetchQuizQuestions(category, difficulty);
    res.json(data);
  }));

  // Live Flight Tracker & Shipping Tracker endpoints
  app.get('/api/flights', asyncRoute(async (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region.slice(0, 50) : 'Pakistan';
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 20) : '';
    const data = await fetchFlightsFeed(region, q);
    res.json(data);
  }));

  app.get('/api/shipping', asyncRoute(async (_req, res) => {
    const data = await fetchShippingIntelligence();
    res.json(data);
  }));

  app.get('/api/travel/destination', asyncRoute(async (req, res) => {
    const name = typeof req.query.name === 'string' ? sanitizeString(req.query.name, 80) : 'Dubai';
    const data = await fetchTravelDestinationInfo(name);
    res.json(data);
  }));

  // Personalized Country/City Intelligence Feed
  app.get('/api/feed', asyncRoute(async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 60) : 'Pakistan';
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 60) : 'Faisalabad';
    const data = await fetchPersonalizedIntelligenceFeed(country, city);
    res.json(data);
  }));

  // Smart Price Alerts API & Scheduled Monitoring endpoints
  app.get('/api/alerts', asyncRoute(async (_req, res) => {
    const state = await listAlertsState();
    res.json(state);
  }));

  app.post('/api/alerts', alertWriteLimiter, asyncRoute(async (req, res) => {
    try {
      const rule = await createPriceAlert({
        assetKey: sanitizeString(req.body?.assetKey, 40),
        condition: req.body?.condition,
        targetValue: Number(req.body?.targetValue),
        notifyBrowser: Boolean(req.body?.notifyBrowser),
        notifyEmail: Boolean(req.body?.notifyEmail),
        emailAddress: typeof req.body?.emailAddress === 'string' ? sanitizeString(req.body.emailAddress, 140) : undefined,
      });
      res.status(201).json({ ok: true, alert: rule });
    } catch (err) {
      res.status(400).json({ ok: false, error: err instanceof Error ? err.message : 'Unable to create alert.' });
    }
  }));

  app.patch('/api/alerts/:id', alertWriteLimiter, (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const updated = updatePriceAlert(id, {
      active: typeof req.body?.active === 'boolean' ? req.body.active : undefined,
      targetValue: req.body?.targetValue !== undefined ? Number(req.body.targetValue) : undefined,
      condition: req.body?.condition,
    });
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Alert not found.' });
      return;
    }
    res.json({ ok: true, alert: updated });
  });

  app.delete('/api/alerts/:id', alertWriteLimiter, (req, res) => {
    const ok = deletePriceAlert(sanitizeString(req.params.id, 60));
    res.status(ok ? 200 : 404).json({ ok });
  });

  app.post('/api/alerts/check', alertWriteLimiter, asyncRoute(async (_req, res) => {
    const result = await runScheduledAlertCheck();
    res.json({ ok: true, ...result });
  }));

  app.post('/api/alerts/notifications/read', alertWriteLimiter, (_req, res) => {
    markNotificationsRead();
    res.json({ ok: true });
  });

  // Contact form submission handler
  const recentSubmissions: Array<{ name: string; email: string; subject: string; message: string; receivedAt: string }> = [];

  app.post('/api/contact', contactLimiter, asyncRoute(async (req, res) => {
    const name = sanitizeString(req.body?.name, 100);
    const email = sanitizeString(req.body?.email, 160);
    const subject = sanitizeString(req.body?.subject, 160);
    const message = sanitizeString(req.body?.message, 3000);

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (subject.length < 3) {
      res.status(400).json({ ok: false, error: 'Please enter a clear subject line.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ ok: false, error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const record = { name, email, subject, message, receivedAt: new Date().toISOString() };
    recentSubmissions.push(record);
    if (recentSubmissions.length > 50) recentSubmissions.shift();
    addContactMessage(record);

    const resendKey = process.env.RESEND_API_KEY;
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    const configuredRecipient = getPublicSiteConfig().settings.contactEmail || 'zainali786abbas@gmail.com';

    if (resendKey) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL || 'Daily Life Helper <onboarding@resend.dev>',
            to: [configuredRecipient],
            reply_to: email,
            subject: `[Daily Life Helper] ${subject}`,
            text: `From: ${name} <${email}>\nReceived: ${record.receivedAt}\n\n${message}`,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (emailRes.ok) {
          res.json({
            ok: true,
            delivered: true,
            message: `Thank you. Your message has been delivered to ${configuredRecipient}.`,
          });
          return;
        }
      } catch {
        // Fall through
      }
    }

    if (webhookUrl) {
      try {
        const hookRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
          signal: AbortSignal.timeout(8000),
        });
        if (hookRes.ok) {
          res.json({
            ok: true,
            delivered: true,
            message: 'Thank you. Your inquiry has been forwarded to our team.',
          });
          return;
        }
      } catch {
        // Fall through
      }
    }

    res.json({
      ok: true,
      delivered: false,
      reason: 'mailer_not_configured',
      message:
        `Your inquiry passed validation and was recorded by the server, but automatic email dispatch is not yet active because RESEND_API_KEY or CONTACT_WEBHOOK_URL is not configured in environment secrets. Please also email ${configuredRecipient} directly for urgent inquiries.`,
    });
  }));

  // API 404 and JSON error middleware before SPA fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status = typeof (err as { status?: unknown })?.status === 'number' ? (err as { status: number }).status : 500;
    if (status === 400 && req.path.startsWith('/api')) {
      res.status(400).json({ ok: false, error: 'Invalid JSON request payload.' });
      return;
    }
    if (req.path.startsWith('/api')) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[API Error]', msg);
      recordSystemError('API Server', msg, req.path);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        ok: false,
        error: 'Unable to complete API request right now. Please try again shortly.',
      });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '7d',
        immutable: true,
      }),
    );
    app.use(
      express.static(distPath, {
        maxAge: '1h',
        index: false,
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  startBackgroundAlertMonitor();
  startPersistentAutomationScheduler();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Daily Life Helper server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
