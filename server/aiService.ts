import { GoogleGenAI } from '@google/genai';
import type { AiChatSource } from '../src/types/index.ts';
import { getAiControlSettings } from './adminService.ts';
import { fetchCurrencyRates, fetchMarketsData, fetchNewsFeed, fetchWeatherData } from './dataProviders.ts';
import { recordAiCall } from './telemetryService.ts';

let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export interface AiChatRequestPayload {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  language?: 'Auto' | 'English' | 'Urdu' | 'Roman Urdu';
  taskMode?: string;
  includeLiveContext?: boolean;
  city?: string;
  country?: string;
}

export interface AiChatResponsePayload {
  ok: boolean;
  answer?: string;
  sources: AiChatSource[];
  usedLiveContext: boolean;
  error?: string;
  model: string;
  timestamp: string;
}

const MODE_KEY_MAP: Record<string, keyof ReturnType<typeof getAiControlSettings>['enabledModes']> = {
  'Ask Anything': 'askAnything',
  'Summarize Text': 'summarize',
  'Compare Countries': 'compareCountries',
  'Market Explainer': 'marketExplainer',
  Translate: 'translate',
  'Short Report': 'shortReport',
};

export async function runAiAssistantChat(req: AiChatRequestPayload): Promise<AiChatResponsePayload> {
  const aiConfig = getAiControlSettings();
  const activeModel = aiConfig.model || 'gemini-4-hydrogen';

  if (!aiConfig.enabled) {
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error: 'AI Daily Assistant is currently disabled by the platform administrator.',
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  }

  const modeKey = req.taskMode ? MODE_KEY_MAP[req.taskMode] : undefined;
  if (modeKey && aiConfig.enabledModes && aiConfig.enabledModes[modeKey] === false) {
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error: `The "${req.taskMode}" AI mode is currently disabled by the administrator.`,
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  }

  const cleanMsg = (req.message || '').trim().slice(0, 4000);
  if (!cleanMsg) {
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error: 'Please enter a question or text for the AI Assistant.',
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  }

  const ai = getAiClient();
  if (!ai) {
    recordAiCall(false, 0, 'GEMINI_API_KEY not configured');
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error:
        'AI Daily Assistant requires a configured GEMINI_API_KEY in Settings > Secrets (server environment). No simulated responses are generated when the API key is absent.',
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  }

  let liveSnapshotBlock = '';
  let usedLiveContext = false;
  const shouldUseContext = req.includeLiveContext ?? aiConfig.includeLiveContextDefault;

  if (shouldUseContext !== false) {
    try {
      const [weather, markets, fx, news] = await Promise.all([
        fetchWeatherData({ city: req.city || 'Faisalabad', country: req.country || 'Pakistan' }),
        fetchMarketsData(),
        fetchCurrencyRates('USD'),
        fetchNewsFeed('All'),
      ]);

      const gold = markets.quotes.find((q) => q.symbol === 'GC=F');
      const silver = markets.quotes.find((q) => q.symbol === 'SI=F');
      const brent = markets.quotes.find((q) => q.symbol === 'BZ=F');
      const btc = markets.quotes.find((q) => q.symbol === 'BTC-USD');
      const kse = markets.quotes.find((q) => q.symbol === 'KSE100.KA');
      const petrol = markets.fuelPakistan?.find((f) => f.id === 'pk-petrol');
      const diesel = markets.fuelPakistan?.find((f) => f.id === 'pk-diesel');

      const headlines = news.items
        .slice(0, 5)
        .map((n) => `- [${n.category}] ${n.title} (${n.sourceName}, ${n.publishedAt.slice(0, 10)})`)
        .join('\n');

      liveSnapshotBlock = `
VERIFIED LIVE PLATFORM SNAPSHOT (${new Date().toISOString()}):
- Selected Location: ${weather.city.name}, ${weather.city.country}; Weather: ${weather.current ? `${weather.current.temperature}°C, ${weather.current.condition}` : 'Unavailable'}
- USD/PKR: ${fx.rates['PKR'] ?? 'Unavailable'}, EUR/USD: ${fx.rates['EUR'] ? (1 / fx.rates['EUR']).toFixed(4) : 'Unavailable'}, USD/AED: ${fx.rates['AED'] ?? 'Unavailable'}, USD/SAR: ${fx.rates['SAR'] ?? 'Unavailable'}
- Gold (GC=F): ${gold?.price ? `$${gold.price}/oz` : 'Unavailable'}${markets.pakistanBullion ? ` | Pakistan 24K Tola derived: PKR ${markets.pakistanBullion.perTola24k}` : ''}
- Silver (SI=F): ${silver?.price ? `$${silver.price}/oz` : 'Unavailable'}
- Brent Crude (BZ=F): ${brent?.price ? `$${brent.price}/bbl` : 'Unavailable'}
- Bitcoin (BTC-USD): ${btc?.price ? `$${btc.price}` : 'Unavailable'}
- PSX KSE-100: ${kse?.price ?? 'Unavailable'}
- Pakistan PSO Fuel: Petrol ${petrol?.price ? `PKR ${petrol.price}/L` : 'Unavailable'}, Diesel ${diesel?.price ? `PKR ${diesel.price}/L` : 'Unavailable'}
- Latest Verified News Headlines:
${headlines}
`;
      usedLiveContext = true;
    } catch {
      usedLiveContext = false;
    }
  }

  const resolvedLang = req.language || aiConfig.defaultLanguage || 'Auto';
  const langDirective =
    resolvedLang === 'Urdu'
      ? 'Respond in clear, natural Urdu script (اردو).'
      : resolvedLang === 'Roman Urdu'
        ? 'Respond in clear, easy-to-read Roman Urdu.'
        : resolvedLang === 'English'
          ? 'Respond in clear, concise English.'
          : 'Respond in the same language the user used (English, Urdu, or Roman Urdu).';

  const modeDirective = req.taskMode ? `Requested task mode: ${req.taskMode}.` : '';

  const systemInstruction = `You are the AI Daily Assistant for ZI Daily Life Helper.
Your role is to explain complex topics clearly, research subjects accurately, summarize articles or text, compare countries/products, explain market movements, translate information, and produce concise structured reports.

Strict truthfulness & grounding rules:
1. Never invent live prices, breaking news, statistics, or flight/job data.
2. When answering about current events or live markets, rely on the verified platform snapshot below and Google Search grounding results, and clearly distinguish verified facts from analysis or estimates.
3. If live data for a specific item is not available, say so honestly instead of guessing.
4. Keep responses well-structured with crisp headings or short bullet points.
5. ${langDirective} ${modeDirective}
${liveSnapshotBlock}`;

  const priorTurns = (req.history ?? [])
    .slice(-8)
    .filter((m) => m.text && (m.role === 'user' || m.role === 'assistant'))
    .map((m) => ({
      role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
      parts: [{ text: m.text.slice(0, 2500) }],
    }));

  const startMs = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: activeModel,
      contents: [...priorTurns, { role: 'user', parts: [{ text: cleanMsg }] }],
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      throw new Error('Model returned an empty response.');
    }

    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const seenUris = new Set<string>();
    const sources: AiChatSource[] = [];
    for (const chunk of rawChunks) {
      const web = (chunk as { web?: { uri?: string; title?: string } }).web;
      if (web?.uri && /^https?:\/\//i.test(web.uri) && !seenUris.has(web.uri)) {
        seenUris.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          uri: web.uri,
        });
      }
    }

    recordAiCall(true, Date.now() - startMs);
    return {
      ok: true,
      answer,
      sources: sources.slice(0, 8),
      usedLiveContext,
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
    recordAiCall(false, Date.now() - startMs, msg);
    return {
      ok: false,
      sources: [],
      usedLiveContext,
      error: msg.includes('API_KEY') || msg.includes('403')
        ? 'Gemini API key is invalid or unauthorized. Please check GEMINI_API_KEY in Settings > Secrets.'
        : msg.includes('429')
          ? 'Gemini API rate quota reached. Please wait a moment and try again.'
          : `AI Assistant error: ${msg}`,
      model: activeModel,
      timestamp: new Date().toISOString(),
    };
  }
}

export interface ArchiveQuestionPayload {
  question: string;
  date?: string;
  country?: string;
  category?: string;
}

export interface ArchiveQuestionResponse {
  ok: boolean;
  answer: string;
  searchedDate: string | null;
  recordsFound: boolean;
  aiSynthesized: boolean;
  citations: Array<{
    type: 'news' | 'market';
    title: string;
    sourceName: string;
    date: string;
    verificationStatus?: string;
    url?: string;
    metric?: string;
  }>;
}

export async function answerHistoricalArchiveQuestion(
  req: ArchiveQuestionPayload,
): Promise<ArchiveQuestionResponse> {
  const { searchHistoricalArchive } = await import('./automationService.ts');
  const qRaw = (req.question || '').trim().slice(0, 500);
  if (qRaw.length < 2) {
    return {
      ok: false,
      answer: 'Please enter a specific historical question, topic, asset name, or YYYY-MM-DD date.',
      searchedDate: null,
      recordsFound: false,
      aiSynthesized: false,
      citations: [],
    };
  }

  // Extract explicit YYYY-MM-DD, yesterday, today, or last week from natural question if date isn't passed
  let date = req.date && /^\d{4}-\d{2}-\d{2}$/.test(req.date) ? req.date : undefined;
  let range: 'all' | 'today' | 'yesterday' | '7d' | '30d' = 'all';
  if (!date) {
    const isoMatch = qRaw.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    if (isoMatch) date = isoMatch[1];
    else if (/\byesterday\b/i.test(qRaw)) range = 'yesterday';
    else if (/\btoday\b/i.test(qRaw)) range = 'today';
    else if (/\b(last week|past week|7 days)\b/i.test(qRaw)) range = '7d';
    else if (/\b(last month|30 days)\b/i.test(qRaw)) range = '30d';
  }

  // Extract meaningful search terms after stripping filler words
  const filler = new Set([
    'what',
    'when',
    'where',
    'which',
    'who',
    'happened',
    'happen',
    'was',
    'were',
    'the',
    'price',
    'prices',
    'news',
    'about',
    'on',
    'in',
    'for',
    'yesterday',
    'today',
    'last',
    'week',
    'month',
    'tell',
    'me',
    'show',
    'archive',
    'archived',
    'stored',
    'history',
    'historical',
    'rate',
    'rates',
    'latest',
    'current',
    'check',
    'find',
    'get',
    'from',
    'that',
    'this',
    'with',
  ]);
  const keywordTokens = qRaw
    .toLowerCase()
    .replace(/\b20\d{2}-\d{2}-\d{2}\b/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !filler.has(w));

  const queryForSearch = keywordTokens.slice(0, 3).join(' ');

  let archiveHit = searchHistoricalArchive({
    q: queryForSearch,
    date,
    range,
    country: req.country,
    category: req.category,
    limit: 12,
  });

  // If multi-word AND filter matched zero, try each meaningful keyword token cleanly
  if (archiveHit.news.length === 0 && archiveHit.markets.length === 0 && keywordTokens.length > 1) {
    for (const tok of keywordTokens.slice(0, 4)) {
      const candidate = searchHistoricalArchive({
        q: tok,
        date,
        range,
        country: req.country,
        category: req.category,
        limit: 12,
      });
      if (candidate.news.length > 0 || candidate.markets.length > 0) {
        archiveHit = candidate;
        break;
      }
    }
  }
  // If user only asked about a date ("what happened on 2026-11-29"), query all stories for that date
  if (archiveHit.news.length === 0 && archiveHit.markets.length === 0 && (date || range !== 'all') && keywordTokens.length <= 2) {
    archiveHit = searchHistoricalArchive({
      date,
      range,
      country: req.country,
      category: req.category,
      limit: 12,
    });
  }

  const newsCitations = archiveHit.news.slice(0, 6).map((n) => ({
    type: 'news' as const,
    title: n.headline,
    sourceName: n.sourceName,
    date: n.publishedAt,
    verificationStatus: n.verificationStatus,
    url: n.url,
  }));

  const marketCitations = archiveHit.markets.slice(0, 6).map((m) => ({
    type: 'market' as const,
    title: m.assetLabel,
    sourceName: m.sourceName,
    date: m.timestamp,
    metric: `${m.value.toLocaleString()} ${m.unit}`,
  }));

  const citations = [...newsCitations, ...marketCitations];
  if (citations.length === 0) {
    const scopeLabel = archiveHit.searchedDate
      ? `for date ${archiveHit.searchedDate}`
      : range !== 'all'
        ? `for range "${range}"`
        : 'matching those keywords';
    return {
      ok: true,
      recordsFound: false,
      aiSynthesized: false,
      searchedDate: archiveHit.searchedDate,
      citations: [],
      answer: `No verified records were found in the platform archive ${scopeLabel}. Currently stored archive dates: ${archiveHit.availableDates.slice(0, 5).join(', ') || 'collection just started'}. We do not fabricate missing historical records.`,
    };
  }

  // Deterministic verified summary
  let answerLines: string[] = [];
  if (newsCitations.length > 0) {
    answerLines.push(
      `Found ${archiveHit.totalNewsMatches} archived news record(s)${archiveHit.searchedDate ? ` for ${archiveHit.searchedDate}` : ''}: ` +
        newsCitations
          .slice(0, 4)
          .map((c) => `[${c.verificationStatus}] ${c.title} (${c.sourceName}, ${c.date.slice(0, 10)})`)
          .join('; ') +
        '.',
    );
  }
  if (marketCitations.length > 0) {
    answerLines.push(
      `Archived market snapshots: ` +
        marketCitations
          .slice(0, 4)
          .map((m) => `${m.title}: ${m.metric} (${m.date.slice(0, 16)} UTC)`)
          .join('; ') +
        '.',
    );
  }

  let aiSynthesized = false;
  const ai = getAiClient();
  const aiCfg = getAiControlSettings();
  if (ai && aiCfg.enabled) {
    try {
      const evidenceBlock = citations
        .map((c) =>
          c.type === 'news'
            ? `- NEWS [${c.verificationStatus}] (${c.date}) ${c.sourceName}: ${c.title} (${c.url})`
            : `- MARKET (${c.date}) ${c.title}: ${c.metric} [${c.sourceName}]`,
        )
        .join('\n');
      const resp = await ai.models.generateContent({
        model: aiCfg.model || 'gemini-4-hydrogen',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Answer this historical archive query concisely using ONLY the verified archive records below. Always mention dates and verification status, and never invent facts outside these records.\n\nQuestion: ${qRaw}\n\nArchived Evidence:\n${evidenceBlock}`,
              },
            ],
          },
        ],
      });
      const text = resp.text?.trim();
      if (text) {
        answerLines = [text];
        aiSynthesized = true;
      }
    } catch {
      // Keep deterministic archive answer cleanly
    }
  }

  return {
    ok: true,
    answer: answerLines.join('\n\n'),
    searchedDate: archiveHit.searchedDate,
    recordsFound: true,
    aiSynthesized,
    citations,
  };
}

