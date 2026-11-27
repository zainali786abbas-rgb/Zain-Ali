import { GoogleGenAI } from '@google/genai';
import type { AiChatSource } from '../src/types/index.ts';
import { fetchCurrencyRates, fetchMarketsData, fetchNewsFeed, fetchWeatherData } from './dataProviders.ts';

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

export async function runAiAssistantChat(req: AiChatRequestPayload): Promise<AiChatResponsePayload> {
  const cleanMsg = (req.message || '').trim().slice(0, 4000);
  if (!cleanMsg) {
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error: 'Please enter a question or text for the AI Assistant.',
      model: 'gemini-4-hydrogen',
      timestamp: new Date().toISOString(),
    };
  }

  const ai = getAiClient();
  if (!ai) {
    return {
      ok: false,
      sources: [],
      usedLiveContext: false,
      error:
        'AI Daily Assistant requires a configured GEMINI_API_KEY in Settings > Secrets (server environment). No simulated responses are generated when the API key is absent.',
      model: 'gemini-4-hydrogen',
      timestamp: new Date().toISOString(),
    };
  }

  let liveSnapshotBlock = '';
  let usedLiveContext = false;

  if (req.includeLiveContext !== false) {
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

  const langDirective =
    req.language === 'Urdu'
      ? 'Respond in clear, natural Urdu script (اردو).'
      : req.language === 'Roman Urdu'
        ? 'Respond in clear, easy-to-read Roman Urdu.'
        : req.language === 'English'
          ? 'Respond in clear, concise English.'
          : 'Respond in the same language the user used (English, Urdu, or Roman Urdu).';

  const modeDirective = req.taskMode ? `Requested task mode: ${req.taskMode}.` : '';

  const systemInstruction = `You are the AI Daily Assistant for Daily Life Helper (Zain Glob).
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

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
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

    return {
      ok: true,
      answer,
      sources: sources.slice(0, 8),
      usedLiveContext,
      model: 'gemini-4-hydrogen',
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
    return {
      ok: false,
      sources: [],
      usedLiveContext,
      error: msg.includes('API_KEY') || msg.includes('403')
        ? 'Gemini API key is invalid or unauthorized. Please check GEMINI_API_KEY in Settings > Secrets.'
        : msg.includes('429')
          ? 'Gemini API rate quota reached. Please wait a moment and try again.'
          : `AI Assistant error: ${msg}`,
      model: 'gemini-4-hydrogen',
      timestamp: new Date().toISOString(),
    };
  }
}
