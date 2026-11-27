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
import { runAiAssistantChat } from './server/aiService.ts';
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
  fetchWorldCountries,
} from './server/superPlatformProviders.ts';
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
  '/contact',
  '/search',
];

function sanitizeString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));

  // SEO: robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\n\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`);
  });

  // SEO: dynamic XML sitemap
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const lastmod = new Date().toISOString().slice(0, 10);
    const urls = [
      ...STATIC_ROUTES.map((r) => `${baseUrl}${r}`),
      ...ARTICLES.map((a) => `${baseUrl}/articles/${a.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (loc) =>
          `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>hourly</changefreq>\n  </url>`,
      )
      .join('\n')}\n</urlset>`;
    res.type('application/xml');
    res.send(xml);
  });

  // Weather endpoints
  app.get('/api/weather/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const results = await searchWeatherCities(q);
    res.json({ results });
  });

  app.get('/api/weather/reverse', async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
      return;
    }
    const city = await reverseGeocodeCoords(lat, lon);
    res.json({ city });
  });

  app.get('/api/weather', async (req, res) => {
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 80) : undefined;
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : undefined;
    const timezone = typeof req.query.timezone === 'string' ? req.query.timezone.slice(0, 60) : undefined;
    const lat = typeof req.query.lat === 'string' && req.query.lat !== '' ? Number(req.query.lat) : undefined;
    const lon = typeof req.query.lon === 'string' && req.query.lon !== '' ? Number(req.query.lon) : undefined;

    const data = await fetchWeatherData({ city, country, lat, lon, timezone });
    res.json(data);
  });

  // Currency endpoints
  app.get('/api/currency', async (req, res) => {
    const base = typeof req.query.base === 'string' ? req.query.base : 'USD';
    const data = await fetchCurrencyRates(base);
    res.json(data);
  });

  app.get('/api/currency/history', async (req, res) => {
    const from = typeof req.query.from === 'string' ? req.query.from : 'USD';
    const to = typeof req.query.to === 'string' ? req.query.to : 'EUR';
    const data = await fetchCurrencyHistory(from, to);
    res.json(data);
  });

  // Markets & commodities endpoints
  app.get('/api/markets', async (_req, res) => {
    const data = await fetchMarketsData();
    res.json(data);
  });

  app.get('/api/markets/produce', async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 60) : 'Pakistan';
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 60) : 'Lahore';
    const data = await fetchProduceMarket(country, city);
    res.json(data);
  });

  app.get('/api/markets/history', async (req, res) => {
    const symbol = typeof req.query.symbol === 'string' ? req.query.symbol : '';
    const range = typeof req.query.range === 'string' ? req.query.range : '1M';
    if (!symbol) {
      res.status(400).json({ error: 'Symbol query parameter is required.' });
      return;
    }
    const data = await fetchMarketHistory(symbol, range);
    res.json(data);
  });

  // Company public stock quotes endpoint
  app.get('/api/companies/quotes', async (req, res) => {
    const raw = typeof req.query.tickers === 'string' ? req.query.tickers : 'AAPL,MSFT,NVDA,AMZN,TM,SHOP,MEBL.KA,SYS.KA';
    const tickers = raw.split(',').map((t) => t.trim()).filter(Boolean);
    const quotes = await fetchQuotesForTickers(tickers);
    res.json({ quotes, lastUpdated: new Date().toISOString() });
  });

  // News feed endpoint (supports category, query, region, dateRange)
  app.get('/api/news', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const dateRange = typeof req.query.date === 'string' ? req.query.date : undefined;
    const data = await fetchNewsFeed(category, q, region, dateRange);
    res.json(data);
  });

  // Emergencies & accidents endpoint
  app.get('/api/emergencies', async (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;
    const data = await fetchEmergencyIncidents(region, type);
    res.json(data);
  });

  // Cricket & International Sports Center endpoint
  app.get('/api/sports', async (_req, res) => {
    const data = await fetchSportsCenter();
    res.json(data);
  });

  // Jobs & Career Opportunities endpoint
  app.get('/api/jobs', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = await fetchJobsFeed(category, region, q);
    res.json(data);
  });

  // Trending Around the World endpoint
  app.get('/api/trending', async (_req, res) => {
    const data = await fetchTrendingGlobal();
    res.json(data);
  });

  // Manual cache refresh (cooldown guarded)
  app.post('/api/cache/refresh', (_req, res) => {
    const status = clearDataCaches();
    res.json(status);
  });

  // Homepage aggregated snapshot
  app.get('/api/snapshot', async (req, res) => {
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

    const breakingNews = news.items.filter((n) => n.isBreaking).slice(0, 6);
    const pakistanNews = news.items.filter((n) => n.category === 'Pakistan' || n.country === 'Pakistan').slice(0, 4);
    const worldNews = news.items.filter((n) => n.category === 'World' || n.category === 'International Politics').slice(0, 4);
    const techAiNews = news.items.filter((n) => n.category === 'Technology' || n.category === 'AI').slice(0, 4);
    const entertainmentNews = news.items.filter((n) => n.category === 'Entertainment').slice(0, 4);

    res.json({
      weather,
      markets,
      currency,
      topNews: news.items.slice(0, 6),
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
  });

  // AI Daily Assistant (Gemini server-side + Search Grounding)
  app.post('/api/ai/chat', async (req, res) => {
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
  });

  // World Explorer endpoints
  app.get('/api/world/countries', async (_req, res) => {
    const data = await fetchWorldCountries();
    res.json(data);
  });

  app.get('/api/world/summary', async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : '';
    const extract = await fetchCountryWikipediaSummary(country);
    res.json({ country, extract });
  });

  // Global Events & Calendar endpoint
  app.get('/api/events', async (req, res) => {
    const countryCode = typeof req.query.country === 'string' ? req.query.country.slice(0, 8) : 'ALL';
    const year = Number(req.query.year) || new Date().getFullYear();
    const safeYear = year >= 2020 && year <= 2030 ? year : new Date().getFullYear();
    const data = await fetchGlobalEvents(countryCode, safeYear);
    res.json(data);
  });

  // Knowledge Hub & Daily Quiz endpoints
  app.get('/api/knowledge', async (_req, res) => {
    const data = await fetchKnowledgeHub();
    res.json(data);
  });

  app.get('/api/quiz', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.slice(0, 50) : 'All';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.slice(0, 20) : 'medium';
    const data = await fetchQuizQuestions(category, difficulty);
    res.json(data);
  });

  // Live Flight Tracker & Shipping Tracker endpoints
  app.get('/api/flights', async (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region.slice(0, 50) : 'Pakistan';
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 20) : '';
    const data = await fetchFlightsFeed(region, q);
    res.json(data);
  });

  app.get('/api/shipping', async (_req, res) => {
    const data = await fetchShippingIntelligence();
    res.json(data);
  });

  // Personalized Country/City Intelligence Feed
  app.get('/api/feed', async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.slice(0, 60) : 'Pakistan';
    const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 60) : 'Faisalabad';
    const data = await fetchPersonalizedIntelligenceFeed(country, city);
    res.json(data);
  });

  // Smart Price Alerts API & Scheduled Monitoring endpoints
  app.get('/api/alerts', async (_req, res) => {
    const state = await listAlertsState();
    res.json(state);
  });

  app.post('/api/alerts', async (req, res) => {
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
  });

  app.patch('/api/alerts/:id', (req, res) => {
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

  app.delete('/api/alerts/:id', (req, res) => {
    const ok = deletePriceAlert(sanitizeString(req.params.id, 60));
    res.status(ok ? 200 : 404).json({ ok });
  });

  app.post('/api/alerts/check', async (_req, res) => {
    const result = await runScheduledAlertCheck();
    res.json({ ok: true, ...result });
  });

  app.post('/api/alerts/notifications/read', (_req, res) => {
    markNotificationsRead();
    res.json({ ok: true });
  });

  // Contact form submission handler
  const recentSubmissions: Array<{ name: string; email: string; subject: string; message: string; receivedAt: string }> = [];

  app.post('/api/contact', async (req, res) => {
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

    const resendKey = process.env.RESEND_API_KEY;
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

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
            to: ['zainali786abbas@gmail.com'],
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
            message: 'Thank you. Your message has been delivered to zainali786abbas@gmail.com.',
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
        'Your inquiry passed validation and was recorded by the server, but automatic email dispatch is not yet active because RESEND_API_KEY or CONTACT_WEBHOOK_URL is not configured in environment secrets. Please also email zainali786abbas@gmail.com directly for urgent inquiries.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  startBackgroundAlertMonitor();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Daily Life Helper server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
