import { XMLParser } from 'fast-xml-parser';
import { FEATURED_CITIES } from '../src/data/cities.ts';
import type {
  BondsMarketResponse,
  ChartRangeKey,
  CurrencyHistoryResponse,
  CurrencyResponse,
  EmergenciesResponse,
  EmergencyIncident,
  FuelPriceItem,
  GoldPkrRates,
  JobPostingItem,
  JobsResponse,
  MarketHistoryResponse,
  MarketQuote,
  MarketsResponse,
  NewsCategory,
  NewsItem,
  NewsResponse,
  ProduceItemPrice,
  ProduceMarketResponse,
  SportsResponse,
  SportsScoreItem,
  TreasuryYieldPoint,
  TrendingItem,
  TrendingResponse,
  WeatherResponse,
} from '../src/types/index.ts';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
let lastManualFlush = 0;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

const MAX_CACHE_ENTRIES = 400;

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached<T>(key: string, data: T, ttlMs: number): void {
  const now = Date.now();
  if (cache.size >= MAX_CACHE_ENTRIES) {
    for (const [k, v] of cache.entries()) {
      if (now > v.expiresAt) cache.delete(k);
    }
    while (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey === undefined) break;
      cache.delete(oldestKey);
    }
  }
  cache.set(key, { data, expiresAt: now + ttlMs });
}

export function clearDataCaches(): { cleared: boolean; cooldownRemainingSec: number } {
  const now = Date.now();
  const cooldownMs = 25 * 1000;
  if (now - lastManualFlush < cooldownMs) {
    return {
      cleared: false,
      cooldownRemainingSec: Math.ceil((cooldownMs - (now - lastManualFlush)) / 1000),
    };
  }
  cache.clear();
  lastManualFlush = now;
  return { cleared: true, cooldownRemainingSec: 0 };
}

function decodeWmoCode(code: number): string {
  const map: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Heavy thunderstorm with hail',
  };
  return map[code] ?? 'Variable conditions';
}

function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function stripHtmlTags(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferGeo(text: string, defaultCountry = 'International', defaultRegion = 'Worldwide'): { country: string; region: string } {
  const t = text.toLowerCase();
  if (/\b(pakistan|karachi|lahore|islamabad|faisalabad|peshawar|quetta|rawalpindi|psx|pcb|babar|imran|balochistan|sindh|punjab)\b/.test(t)) {
    return { country: 'Pakistan', region: 'Pakistan' };
  }
  if (/\b(india|mumbai|delhi|china|beijing|shanghai|japan|tokyo|korea|indonesia|bangladesh|sri lanka|asia|afghanistan)\b/.test(t)) {
    return { country: 'Asia', region: 'Asia' };
  }
  if (/\b(uae|dubai|saudi|riyadh|qatar|gaza|israel|iran|iraq|lebanon|syria|middle east|yemen|oman|kuwait)\b/.test(t)) {
    return { country: 'Middle East', region: 'Middle East' };
  }
  if (/\b(uk|britain|london|england|france|paris|germany|berlin|ukraine|russia|europe|italy|spain|eu|premier league)\b/.test(t)) {
    return { country: 'Europe', region: 'Europe' };
  }
  if (/\b(us|u\.s\.|usa|america|washington|new york|canada|toronto|california|nasdaq|wall street|mexico)\b/.test(t)) {
    return { country: 'North America', region: 'North America' };
  }
  if (/\b(brazil|argentina|chile|colombia|peru|venezuela|south america)\b/.test(t)) {
    return { country: 'South America', region: 'South America' };
  }
  if (/\b(south africa|nigeria|egypt|kenya|sudan|ethiopia|morocco|africa)\b/.test(t)) {
    return { country: 'Africa', region: 'Africa' };
  }
  return { country: defaultCountry, region: defaultRegion };
}

export async function searchWeatherCities(query: string) {
  const clean = query.trim().slice(0, 80);
  if (clean.length < 2) return [];
  const cacheKey = `geo:${clean.toLowerCase()}`;
  const hit = getCached<Array<{ name: string; country: string; lat: number; lon: number; timezone: string }>>(cacheKey);
  if (hit) return hit;

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=8&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      results?: Array<{
        name: string;
        country?: string;
        admin1?: string;
        latitude: number;
        longitude: number;
        timezone?: string;
      }>;
    };
    const list = (json.results ?? []).map((r) => ({
      name: r.admin1 && r.admin1 !== r.name ? `${r.name}, ${r.admin1}` : r.name,
      country: r.country ?? 'International',
      lat: r.latitude,
      lon: r.longitude,
      timezone: r.timezone ?? 'auto',
    }));
    setCached(cacheKey, list, 60 * 60 * 1000);
    return list;
  } catch {
    return [];
  }
}

export async function reverseGeocodeCoords(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return null;
  }
  const cacheKey = `revgeo:${lat.toFixed(2)}:${lon.toFixed(2)}`;
  const hit = getCached<{ name: string; country: string; lat: number; lon: number; timezone: string }>(cacheKey);
  if (hit) return hit;

  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lon))}&localityLanguage=en`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
    };
    const name = json.city || json.locality || json.principalSubdivision || 'Detected Location';
    const country = json.countryName || 'International';
    const result = { name, country, lat, lon, timezone: 'auto' };
    setCached(cacheKey, result, 60 * 60 * 1000);
    return result;
  } catch {
    // Nearest featured city fallback by Euclidean distance
    let best = FEATURED_CITIES[0];
    let minD = Infinity;
    for (const c of FEATURED_CITIES) {
      const d = Math.hypot(c.lat - lat, c.lon - lon);
      if (d < minD) {
        minD = d;
        best = c;
      }
    }
    return {
      name: best.name,
      country: best.country,
      lat,
      lon,
      timezone: 'auto',
    };
  }
}

export async function fetchWeatherData(params: {
  city?: string;
  country?: string;
  lat?: number;
  lon?: number;
  timezone?: string;
}): Promise<WeatherResponse> {
  const matchedPreset = params.city
    ? FEATURED_CITIES.find(
        (c) =>
          c.name.toLowerCase() === params.city!.toLowerCase() ||
          c.id.toLowerCase() === params.city!.toLowerCase(),
      )
    : undefined;

  const lat = Number.isFinite(params.lat) && Math.abs(Number(params.lat)) <= 90 ? Number(params.lat) : (matchedPreset?.lat ?? 31.4504);
  const lon = Number.isFinite(params.lon) && Math.abs(Number(params.lon)) <= 180 ? Number(params.lon) : (matchedPreset?.lon ?? 73.135);
  const cityName = matchedPreset?.name ?? params.city ?? 'Faisalabad';
  const country = matchedPreset?.country ?? params.country ?? 'Pakistan';
  const timezone = matchedPreset?.timezone ?? params.timezone ?? 'auto';

  const cacheKey = `weather:${lat.toFixed(3)}:${lon.toFixed(3)}`;
  const cached = getCached<WeatherResponse>(cacheKey);
  if (cached) return cached;

  try {
    const apiUrl = new URL('https://api.open-meteo.com/v1/forecast');
    apiUrl.searchParams.set('latitude', String(lat));
    apiUrl.searchParams.set('longitude', String(lon));
    apiUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m',
    );
    apiUrl.searchParams.set('hourly', 'temperature_2m,weather_code,precipitation_probability,visibility,uv_index');
    apiUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum',
    );
    apiUrl.searchParams.set('timezone', timezone || 'auto');
    apiUrl.searchParams.set('forecast_days', '7');

    const res = await fetch(apiUrl.toString(), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      throw new Error(`Open-Meteo returned HTTP ${res.status}`);
    }

    const raw = (await res.json()) as {
      timezone?: string;
      latitude?: number;
      longitude?: number;
      current?: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        is_day: number;
        weather_code: number;
        wind_speed_10m: number;
        wind_direction_10m: number;
      };
      hourly?: {
        time: string[];
        temperature_2m: number[];
        weather_code: number[];
        precipitation_probability?: number[];
        visibility?: number[];
        uv_index?: number[];
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        sunrise: string[];
        sunset: string[];
        uv_index_max?: number[];
        precipitation_sum?: number[];
      };
    };

    const currentHourIdx = 0;
    const visibilityMeters = raw.hourly?.visibility?.[currentHourIdx];
    const uvVal = raw.hourly?.uv_index?.[currentHourIdx];
    const precipProb = raw.hourly?.precipitation_probability?.[currentHourIdx];

    const hourly = (raw.hourly?.time ?? []).slice(0, 24).map((t, i) => ({
      time: t,
      temperature: raw.hourly?.temperature_2m?.[i] ?? 0,
      weatherCode: raw.hourly?.weather_code?.[i] ?? 0,
      condition: decodeWmoCode(raw.hourly?.weather_code?.[i] ?? 0),
      precipitationProb: raw.hourly?.precipitation_probability?.[i] ?? null,
    }));

    const daily = (raw.daily?.time ?? []).map((d, i) => ({
      date: d,
      tempMax: raw.daily?.temperature_2m_max?.[i] ?? 0,
      tempMin: raw.daily?.temperature_2m_min?.[i] ?? 0,
      weatherCode: raw.daily?.weather_code?.[i] ?? 0,
      condition: decodeWmoCode(raw.daily?.weather_code?.[i] ?? 0),
      sunrise: raw.daily?.sunrise?.[i] ?? '',
      sunset: raw.daily?.sunset?.[i] ?? '',
      uvIndexMax: raw.daily?.uv_index_max?.[i] ?? null,
      precipitationSum: raw.daily?.precipitation_sum?.[i] ?? null,
    }));

    const alerts: string[] = [];
    if (raw.current && raw.current.temperature_2m >= 40) {
      alerts.push('High heat advisory: Stay hydrated and limit direct midday sun exposure.');
    }
    if (raw.current && raw.current.wind_speed_10m >= 45) {
      alerts.push('Strong wind advisory: Elevated wind speeds recorded in the local forecast grid.');
    }
    if (raw.current && [95, 96, 99].includes(raw.current.weather_code)) {
      alerts.push('Thunderstorm activity reported in current atmospheric model conditions.');
    }
    if (typeof visibilityMeters === 'number' && visibilityMeters < 1500) {
      alerts.push('Low visibility advisory: Fog or haze conditions reducing surface visibility below 1.5 km.');
    }

    const gridLat = raw.latitude ?? lat;
    const gridLon = raw.longitude ?? lon;

    const payload: WeatherResponse = {
      city: {
        name: cityName,
        country,
        lat,
        lon,
        timezone: raw.timezone ?? timezone,
      },
      stationNote: `Forecast grid cell (${gridLat.toFixed(2)}°, ${gridLon.toFixed(2)}°) via Open-Meteo — regional meteorological resolution, not street-level sensor readings.`,
      current: raw.current
        ? {
            temperature: raw.current.temperature_2m,
            apparentTemperature: raw.current.apparent_temperature,
            humidity: raw.current.relative_humidity_2m,
            windSpeed: raw.current.wind_speed_10m,
            windDirection: raw.current.wind_direction_10m,
            precipitationProb: typeof precipProb === 'number' ? precipProb : null,
            visibilityKm: typeof visibilityMeters === 'number' ? Number((visibilityMeters / 1000).toFixed(1)) : null,
            uvIndex: typeof uvVal === 'number' ? uvVal : null,
            weatherCode: raw.current.weather_code,
            condition: decodeWmoCode(raw.current.weather_code),
            isDay: raw.current.is_day === 1,
          }
        : null,
      hourly,
      daily,
      sunrise: daily[0]?.sunrise ?? null,
      sunset: daily[0]?.sunset ?? null,
      alerts,
      sourceName: 'Open-Meteo Weather Service',
      lastUpdated: new Date().toISOString(),
      dataMode: 'live',
    };

    setCached(cacheKey, payload, 10 * 60 * 1000);
    return payload;
  } catch (err) {
    return {
      city: { name: cityName, country, lat, lon, timezone },
      stationNote: 'Weather station grid currently unavailable.',
      current: null,
      hourly: [],
      daily: [],
      sunrise: null,
      sunset: null,
      alerts: [],
      sourceName: 'Open-Meteo Weather Service',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
      error: err instanceof Error ? err.message : 'Unable to reach weather data provider.',
    };
  }
}

export async function fetchCurrencyRates(base = 'USD'): Promise<CurrencyResponse> {
  const cleanBase = base.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'USD';
  const cacheKey = `fx:${cleanBase}`;
  const cached = getCached<CurrencyResponse>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(cleanBase)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`ExchangeRate-API HTTP ${res.status}`);
    const json = (await res.json()) as {
      result?: string;
      base_code?: string;
      rates?: Record<string, number>;
      time_last_update_utc?: string;
      time_next_update_utc?: string;
    };
    if (json.result !== 'success' || !json.rates) {
      throw new Error('Exchange rate feed returned an invalid response.');
    }

    const payload: CurrencyResponse = {
      base: json.base_code ?? cleanBase,
      rates: json.rates,
      sourceName: 'ExchangeRate-API Open Feed',
      lastUpdated: json.time_last_update_utc
        ? new Date(json.time_last_update_utc).toISOString()
        : new Date().toISOString(),
      nextUpdate: json.time_next_update_utc,
      dataMode: 'live',
    };
    setCached(cacheKey, payload, 15 * 60 * 1000);
    return payload;
  } catch (err) {
    return {
      base: cleanBase,
      rates: {},
      sourceName: 'ExchangeRate-API Open Feed',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
      error: err instanceof Error ? err.message : 'Currency exchange feed temporarily unavailable.',
    };
  }
}

export async function fetchCurrencyHistory(from = 'USD', to = 'EUR'): Promise<CurrencyHistoryResponse> {
  const cleanFrom = from.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'USD';
  const cleanTo = to.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'EUR';
  const cacheKey = `fx-hist:${cleanFrom}:${cleanTo}`;
  const cached = getCached<CurrencyHistoryResponse>(cacheKey);
  if (cached) return cached;

  if (cleanFrom === cleanTo) {
    return {
      from: cleanFrom,
      to: cleanTo,
      series: [],
      sourceName: 'European Central Bank via Frankfurter',
      lastUpdated: new Date().toISOString(),
      dataMode: 'reference',
      note: 'Select two different currencies to compare historical movements.',
    };
  }

  try {
    const end = new Date();
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const url = `https://api.frankfurter.app/${fmt(start)}..${fmt(end)}?from=${encodeURIComponent(cleanFrom)}&to=${encodeURIComponent(cleanTo)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) {
      return {
        from: cleanFrom,
        to: cleanTo,
        series: [],
        sourceName: 'European Central Bank via Frankfurter',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        note: `Historical 30-day ECB reference series is not published for ${cleanFrom}/${cleanTo}. Live spot conversion remains active above.`,
      };
    }
    const json = (await res.json()) as { rates?: Record<string, Record<string, number>> };
    const series = Object.entries(json.rates ?? {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, obj]) => ({ date, rate: obj[cleanTo] ?? 0 }))
      .filter((pt) => pt.rate > 0);

    const payload: CurrencyHistoryResponse = {
      from: cleanFrom,
      to: cleanTo,
      series,
      sourceName: 'European Central Bank via Frankfurter',
      lastUpdated: new Date().toISOString(),
      dataMode: series.length > 0 ? 'live' : 'unavailable',
    };
    setCached(cacheKey, payload, 60 * 60 * 1000);
    return payload;
  } catch {
    return {
      from: cleanFrom,
      to: cleanTo,
      series: [],
      sourceName: 'European Central Bank via Frankfurter',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
      note: 'Historical series provider is currently unreachable.',
    };
  }
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        symbol?: string;
        currency?: string;
        exchangeTimezoneName?: string;
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
        regularMarketTime?: number;
        marketState?: string;
      };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
  };
}

async function fetchYahooSymbol(
  symbol: string,
  metaInfo: Pick<MarketQuote, 'name' | 'category' | 'unit' | 'exchangeTimezone' | 'tradingHoursNote'>,
): Promise<MarketQuote> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as YahooChartResponse;
    const result = json.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') {
      throw new Error('Missing quote price');
    }

    const timestamps = result?.timestamp ?? [];
    const closes = result?.indicators?.quote?.[0]?.close ?? [];
    const history: Array<{ date: string; close: number }> = [];
    for (let i = 0; i < timestamps.length; i++) {
      const c = closes[i];
      if (typeof c === 'number' && Number.isFinite(c)) {
        history.push({
          date: new Date(timestamps[i] * 1000).toISOString().slice(0, 10),
          close: Number(c.toFixed(2)),
        });
      }
    }

    const latestHist = history[history.length - 1];
    const prevHist = history[history.length - 2];
    const metaTimeMs = meta.regularMarketTime ? meta.regularMarketTime * 1000 : 0;
    const latestHistMs = latestHist ? new Date(`${latestHist.date}T15:30:00Z`).getTime() : 0;
    const isMetaStale = Boolean(latestHist && metaTimeMs > 0 && latestHistMs - metaTimeMs > 7 * 24 * 60 * 60 * 1000);

    const rawPrice = isMetaStale ? latestHist.close : meta.regularMarketPrice;
    const matchedLastBar = latestHist && Math.abs(latestHist.close - rawPrice) <= Math.max(0.05, rawPrice * 0.002);
    const priorTradingClose = matchedLastBar ? prevHist?.close : latestHist?.close;
    const prev = isMetaStale
      ? (prevHist?.close ?? latestHist.close)
      : (meta.previousClose ?? priorTradingClose ?? meta.chartPreviousClose ?? meta.regularMarketPrice);
    const price = Number(rawPrice.toFixed(2));
    const change = Number((price - prev).toFixed(2));
    const changePercent = prev > 0 ? Number(((change / prev) * 100).toFixed(2)) : 0;
    const lastUpdated = isMetaStale
      ? new Date(`${latestHist.date}T10:30:00.000Z`).toISOString()
      : meta.regularMarketTime
        ? new Date(meta.regularMarketTime * 1000).toISOString()
        : new Date().toISOString();

    return {
      symbol,
      name: metaInfo.name,
      category: metaInfo.category,
      unit: metaInfo.unit,
      currency: meta.currency ?? 'USD',
      price,
      previousClose: Number(prev.toFixed(2)),
      change,
      changePercent,
      marketState: meta.marketState ?? 'DELAYED',
      exchangeTimezone: meta.exchangeTimezoneName ?? metaInfo.exchangeTimezone ?? 'UTC',
      tradingHoursNote: metaInfo.tradingHoursNote,
      dataMode: metaInfo.category === 'crypto' ? 'live' : 'delayed',
      sourceName: 'Yahoo Finance Market Feed (Delayed / Exchange Session)',
      lastUpdated,
      history,
    };
  } catch {
    return {
      symbol,
      name: metaInfo.name,
      category: metaInfo.category,
      unit: metaInfo.unit,
      currency: 'USD',
      price: null,
      previousClose: null,
      change: null,
      changePercent: null,
      marketState: 'UNAVAILABLE',
      exchangeTimezone: metaInfo.exchangeTimezone ?? 'UTC',
      tradingHoursNote: metaInfo.tradingHoursNote,
      dataMode: 'unavailable',
      sourceName: 'Market Feed',
      lastUpdated: new Date().toISOString(),
      history: [],
      note: 'Upstream market quote temporarily unavailable.',
    };
  }
}

async function fetchPsxKse100Quote(): Promise<MarketQuote> {
  try {
    const res = await fetch('https://dps.psx.com.pk/', {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(6500),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const blockMatch = html.match(
      /topIndices__item__name">KSE100<\/div>\s*<div class="topIndices__item__val">([\d,.]+)<\/div>[\s\S]{0,280}?topIndices__item__change">[\s\S]*?([+-]?[\d,.]+)<\/div>\s*<div class="topIndices__item__changep">\(([+-]?[\d,.]+)%\)/i,
    );
    if (!blockMatch) throw new Error('KSE100 block not found');
    const price = Number(blockMatch[1].replace(/,/g, ''));
    const change = Number(blockMatch[2].replace(/,/g, ''));
    const changePercent = Number(blockMatch[3].replace(/,/g, ''));
    if (!Number.isFinite(price)) throw new Error('Invalid KSE100 value');
    const previousClose = Number((price - change).toFixed(2));
    return {
      symbol: 'KSE100.KA',
      name: 'Pakistan Stock Exchange (KSE-100)',
      category: 'index',
      unit: 'Index pts',
      currency: 'PKR',
      price: Number(price.toFixed(2)),
      previousClose,
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      marketState: 'SESSION',
      exchangeTimezone: 'Asia/Karachi',
      tradingHoursNote: 'Mon–Fri 09:30–15:30 PKT',
      dataMode: 'live',
      sourceName: 'Pakistan Stock Exchange (PSX Data Portal)',
      lastUpdated: new Date().toISOString(),
      history: [],
    };
  } catch {
    return {
      symbol: 'KSE100.KA',
      name: 'Pakistan Stock Exchange (KSE-100)',
      category: 'index',
      unit: 'Index pts',
      currency: 'PKR',
      price: null,
      previousClose: null,
      change: null,
      changePercent: null,
      marketState: 'UNAVAILABLE',
      exchangeTimezone: 'Asia/Karachi',
      tradingHoursNote: 'Mon–Fri 09:30–15:30 PKT',
      dataMode: 'unavailable',
      sourceName: 'Pakistan Stock Exchange (PSX Data Portal)',
      lastUpdated: new Date().toISOString(),
      history: [],
      note: 'PSX official portal temporarily unavailable.',
    };
  }
}

const MARKET_SYMBOLS: Array<{
  symbol: string;
  name: string;
  category: MarketQuote['category'];
  unit: string;
  exchangeTimezone: string;
  tradingHoursNote: string;
}> = [
  { symbol: 'GC=F', name: 'Gold (International Futures/Spot)', category: 'precious_metal', unit: 'per troy oz', exchangeTimezone: 'America/New_York', tradingHoursNote: 'COMEX ~23h Globex session' },
  { symbol: 'SI=F', name: 'Silver (International Futures)', category: 'precious_metal', unit: 'per troy oz', exchangeTimezone: 'America/New_York', tradingHoursNote: 'COMEX ~23h Globex session' },
  { symbol: 'PL=F', name: 'Platinum', category: 'precious_metal', unit: 'per troy oz', exchangeTimezone: 'America/New_York', tradingHoursNote: 'NYMEX Globex' },
  { symbol: 'PA=F', name: 'Palladium', category: 'precious_metal', unit: 'per troy oz', exchangeTimezone: 'America/New_York', tradingHoursNote: 'NYMEX Globex' },
  { symbol: 'BZ=F', name: 'Brent Crude Oil', category: 'energy', unit: 'per barrel', exchangeTimezone: 'Europe/London', tradingHoursNote: 'ICE Futures Europe' },
  { symbol: 'CL=F', name: 'WTI Crude Oil', category: 'energy', unit: 'per barrel', exchangeTimezone: 'America/New_York', tradingHoursNote: 'NYMEX WTI Benchmark' },
  { symbol: 'NG=F', name: 'Natural Gas (Henry Hub)', category: 'energy', unit: 'per MMBtu', exchangeTimezone: 'America/New_York', tradingHoursNote: 'Henry Hub NYMEX' },
  { symbol: 'RB=F', name: 'RBOB Gasoline (Petrol Futures)', category: 'fuel', unit: 'USD / gallon', exchangeTimezone: 'America/New_York', tradingHoursNote: 'NYMEX RBOB Gasoline' },
  { symbol: 'HO=F', name: 'ULSD Diesel Futures', category: 'fuel', unit: 'USD / gallon', exchangeTimezone: 'America/New_York', tradingHoursNote: 'NYMEX Heating Oil / ULSD' },
  { symbol: 'HG=F', name: 'Copper', category: 'industrial_metal', unit: 'per lb', exchangeTimezone: 'America/New_York', tradingHoursNote: 'COMEX Copper' },
  { symbol: 'ALI=F', name: 'Aluminum Futures', category: 'industrial_metal', unit: 'USD / metric ton', exchangeTimezone: 'America/New_York', tradingHoursNote: 'COMEX Aluminum' },
  { symbol: 'TIO=F', name: 'Iron Ore (62% Fe CFR China)', category: 'industrial_metal', unit: 'USD / metric ton', exchangeTimezone: 'Asia/Singapore', tradingHoursNote: 'SGX / COMEX Iron Ore' },
  { symbol: 'ZW=F', name: 'Wheat Futures', category: 'commodity', unit: 'US cents / bushel', exchangeTimezone: 'America/Chicago', tradingHoursNote: 'CBOT Grains' },
  { symbol: 'ZR=F', name: 'Rough Rice Futures', category: 'commodity', unit: 'USD / cwt', exchangeTimezone: 'America/Chicago', tradingHoursNote: 'CBOT Grains' },
  { symbol: 'ZC=F', name: 'Corn Futures', category: 'commodity', unit: 'US cents / bushel', exchangeTimezone: 'America/Chicago', tradingHoursNote: 'CBOT Grains' },
  { symbol: 'CT=F', name: 'Cotton Futures', category: 'commodity', unit: 'US cents / lb', exchangeTimezone: 'America/New_York', tradingHoursNote: 'ICE Futures US' },
  { symbol: 'SB=F', name: 'Sugar No. 11 Futures', category: 'food_commodity', unit: 'US cents / lb', exchangeTimezone: 'America/New_York', tradingHoursNote: 'ICE Futures US' },
  { symbol: 'ZL=F', name: 'Soybean Oil (Cooking Oil Benchmark)', category: 'food_commodity', unit: 'US cents / lb', exchangeTimezone: 'America/Chicago', tradingHoursNote: 'CBOT Edible Oil' },
  { symbol: 'KC=F', name: 'Coffee C Futures', category: 'food_commodity', unit: 'US cents / lb', exchangeTimezone: 'America/New_York', tradingHoursNote: 'ICE Futures US' },
  { symbol: 'CC=F', name: 'Cocoa Futures', category: 'food_commodity', unit: 'USD / metric ton', exchangeTimezone: 'America/New_York', tradingHoursNote: 'ICE Futures US' },
  { symbol: '^TNX', name: 'US 10-Year Treasury Yield', category: 'bond', unit: '% Yield', exchangeTimezone: 'America/New_York', tradingHoursNote: 'US Treasury Benchmark' },
  { symbol: '^TYX', name: 'US 30-Year Treasury Yield', category: 'bond', unit: '% Yield', exchangeTimezone: 'America/New_York', tradingHoursNote: 'US Long Bond Benchmark' },
  { symbol: '^FVX', name: 'US 5-Year Treasury Yield', category: 'bond', unit: '% Yield', exchangeTimezone: 'America/New_York', tradingHoursNote: 'US Medium Treasury' },
  { symbol: '^IRX', name: 'US 13-Week T-Bill Yield', category: 'bond', unit: '% Yield', exchangeTimezone: 'America/New_York', tradingHoursNote: 'Short-Term T-Bill' },
  { symbol: 'KSE100.KA', name: 'Pakistan Stock Exchange (KSE-100)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Asia/Karachi', tradingHoursNote: 'Mon–Fri 09:30–15:30 PKT' },
  { symbol: '^GSPC', name: 'S&P 500', category: 'index', unit: 'Index pts', exchangeTimezone: 'America/New_York', tradingHoursNote: 'Mon–Fri 09:30–16:00 ET' },
  { symbol: '^DJI', name: 'Dow Jones Industrial Average', category: 'index', unit: 'Index pts', exchangeTimezone: 'America/New_York', tradingHoursNote: 'Mon–Fri 09:30–16:00 ET' },
  { symbol: '^IXIC', name: 'NASDAQ Composite', category: 'index', unit: 'Index pts', exchangeTimezone: 'America/New_York', tradingHoursNote: 'Mon–Fri 09:30–16:00 ET' },
  { symbol: '^FTSE', name: 'FTSE 100 (London)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Europe/London', tradingHoursNote: 'Mon–Fri 08:00–16:30 GMT' },
  { symbol: '^GDAXI', name: 'DAX Performance Index (Frankfurt)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Europe/Berlin', tradingHoursNote: 'Mon–Fri 09:00–17:30 CET' },
  { symbol: '^N225', name: 'Nikkei 225 (Tokyo)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Asia/Tokyo', tradingHoursNote: 'Mon–Fri 09:00–15:30 JST' },
  { symbol: '^HSI', name: 'Hang Seng Index (Hong Kong)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Asia/Hong_Kong', tradingHoursNote: 'Mon–Fri 09:30–16:00 HKT' },
  { symbol: '000001.SS', name: 'Shanghai Composite (SSE)', category: 'index', unit: 'Index pts', exchangeTimezone: 'Asia/Shanghai', tradingHoursNote: 'Mon–Fri 09:30–15:00 CST' },
  { symbol: 'BTC-USD', name: 'Bitcoin (BTC)', category: 'crypto', unit: 'per BTC', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
  { symbol: 'ETH-USD', name: 'Ethereum (ETH)', category: 'crypto', unit: 'per ETH', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
  { symbol: 'BNB-USD', name: 'BNB (BNB)', category: 'crypto', unit: 'per BNB', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
  { symbol: 'SOL-USD', name: 'Solana (SOL)', category: 'crypto', unit: 'per SOL', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
  { symbol: 'XRP-USD', name: 'XRP (Ripple)', category: 'crypto', unit: 'per XRP', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
  { symbol: 'ADA-USD', name: 'Cardano (ADA)', category: 'crypto', unit: 'per ADA', exchangeTimezone: 'UTC', tradingHoursNote: '24/7 Global Crypto Spot' },
];

export async function fetchPakistanFuelPrices(): Promise<FuelPriceItem[]> {
  const cacheKey = 'fuel:pakistan-pso';
  const cached = getCached<FuelPriceItem[]>(cacheKey);
  if (cached) return cached;

  const psoUrl = 'https://psopk.com/en/fuels/fuel-prices';
  try {
    const res = await fetch(psoUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ');

    const effMatch = clean.match(/Effective From:\s*([A-Za-z0-9,\s]+?)(?=Product Name|PREMIER)/i);
    const effectiveDate = effMatch ? effMatch[1].trim() : new Date().toISOString().slice(0, 10);

    const patterns: Array<{ id: string; name: string; regex: RegExp; unit: string; note: string }> = [
      {
        id: 'pk-petrol',
        name: 'Motor Spirit / Petrol (Premier Euro 5)',
        regex: /PREMIER EURO 5\s*Rs\.?\s*([\d,.]+)\s*\/Ltr/i,
        unit: 'per Litre',
        note: 'Official PSO ex-depot / pump reference rate.',
      },
      {
        id: 'pk-diesel',
        name: 'High-Speed Diesel (Hi-Cetane Euro 5)',
        regex: /HI-CETANE DIESEL EURO 5\s*Rs\.?\s*([\d,.]+)\s*\/Ltr/i,
        unit: 'per Litre',
        note: 'Official PSO High-Speed Diesel rate.',
      },
      {
        id: 'pk-kerosene',
        name: 'Superior Kerosene Oil (SKO)',
        regex: /SKO\s*Rs\.?\s*([\d,.]+)\s*\/Ltr/i,
        unit: 'per Litre',
        note: 'Official notified kerosene rate.',
      },
      {
        id: 'pk-ldo',
        name: 'Light Diesel Oil (LDO)',
        regex: /LDO\s*Rs\.?\s*([\d,.]+)\s*\/Ltr/i,
        unit: 'per Litre',
        note: 'Agricultural & industrial light diesel rate.',
      },
      {
        id: 'pk-lpg',
        name: 'Liquefied Petroleum Gas (LPG)',
        regex: /LPG\s*\(LIQUID PETROLEUM GAS\)\s*Rs\.?\s*([\d,.]+)\s*\/KG/i,
        unit: 'per Kilogram',
        note: 'Notified LPG benchmark rate.',
      },
    ];

    const items: FuelPriceItem[] = patterns.map((p) => {
      const m = clean.match(p.regex);
      const val = m ? Number(m[1].replace(/,/g, '')) : null;
      return {
        id: p.id,
        name: p.name,
        region: 'Pakistan',
        price: val !== null && Number.isFinite(val) ? val : null,
        currency: 'PKR',
        unit: p.unit,
        effectiveDate,
        sourceName: 'Pakistan State Oil (PSO Official)',
        sourceUrl: psoUrl,
        status: val !== null && Number.isFinite(val) ? 'live' : 'unavailable',
        note: p.note,
      };
    });

    setCached(cacheKey, items, 30 * 60 * 1000);
    return items;
  } catch {
    return [
      {
        id: 'pk-petrol',
        name: 'Motor Spirit / Petrol (Premier Euro 5)',
        region: 'Pakistan',
        price: null,
        currency: 'PKR',
        unit: 'per Litre',
        effectiveDate: 'Unavailable',
        sourceName: 'Pakistan State Oil (PSO Official)',
        sourceUrl: psoUrl,
        status: 'unavailable',
        note: 'PSO official rate page temporarily unreachable.',
      },
      {
        id: 'pk-diesel',
        name: 'High-Speed Diesel (Hi-Cetane Euro 5)',
        region: 'Pakistan',
        price: null,
        currency: 'PKR',
        unit: 'per Litre',
        effectiveDate: 'Unavailable',
        sourceName: 'Pakistan State Oil (PSO Official)',
        sourceUrl: psoUrl,
        status: 'unavailable',
        note: 'PSO official rate page temporarily unreachable.',
      },
    ];
  }
}

export async function fetchUsTreasuryYieldCurve(): Promise<BondsMarketResponse> {
  const cacheKey = 'bonds:ustreasury';
  const cached = getCached<BondsMarketResponse>(cacheKey);
  if (cached) return cached;

  const currentYear = new Date().getFullYear();
  const sourceUrl = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${currentYear}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${currentYear}&page&_format=csv`;
  try {
    const res = await fetch(sourceUrl, { signal: AbortSignal.timeout(7500) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csv = await res.text();
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length < 2) throw new Error('Empty Treasury CSV');

    const headers = lines[0].split(',').map((h) => h.replace(/"/g, '').trim());
    const latestCols = lines[1].split(',').map((c) => c.replace(/"/g, '').trim());
    const yieldCurveDate = latestCols[0] ?? null;

    const wantedMaturities = ['1 Mo', '3 Mo', '6 Mo', '1 Yr', '2 Yr', '5 Yr', '7 Yr', '10 Yr', '20 Yr', '30 Yr'];
    const usTreasuryCurve: TreasuryYieldPoint[] = [];
    for (const mat of wantedMaturities) {
      const idx = headers.indexOf(mat);
      if (idx !== -1) {
        const val = Number(latestCols[idx]);
        if (Number.isFinite(val)) {
          usTreasuryCurve.push({ maturity: mat, yieldPct: val });
        }
      }
    }

    const idx10Y = headers.indexOf('10 Yr');
    const usTreasuryHistory10Y: Array<{ date: string; value: number }> = [];
    if (idx10Y !== -1) {
      for (let i = 1; i < Math.min(lines.length, 240); i++) {
        const cols = lines[i].split(',').map((c) => c.replace(/"/g, '').trim());
        const d = cols[0];
        const v = Number(cols[idx10Y]);
        if (d && Number.isFinite(v)) {
          usTreasuryHistory10Y.push({ date: d, value: v });
        }
      }
      usTreasuryHistory10Y.reverse();
    }

    const payload: BondsMarketResponse = {
      yieldCurveDate,
      usTreasuryCurve,
      usTreasuryHistory10Y,
      sourceName: 'U.S. Department of the Treasury (Daily Par Yield Curve)',
      sourceUrl: 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',
      lastUpdated: new Date().toISOString(),
      dataMode: usTreasuryCurve.length > 0 ? 'live' : 'unavailable',
    };
    setCached(cacheKey, payload, 60 * 60 * 1000);
    return payload;
  } catch {
    return {
      yieldCurveDate: null,
      usTreasuryCurve: [],
      usTreasuryHistory10Y: [],
      sourceName: 'U.S. Department of the Treasury',
      sourceUrl: 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
    };
  }
}

interface AmisCommoditySpec {
  id: string;
  commodityId: number;
  name: string;
  group: 'vegetable' | 'fruit' | 'crop';
  defaultUnit: string;
  per100Kg: boolean;
}

const AMIS_COMMODITIES: AmisCommoditySpec[] = [
  { id: 'tomato', commodityId: 26, name: 'Tomato', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'potato', commodityId: 21, name: 'Potato (Fresh)', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'onion', commodityId: 23, name: 'Onion', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'garlic', commodityId: 73, name: 'Garlic (Local)', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'ginger', commodityId: 25, name: 'Ginger (China)', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'green-chilli', commodityId: 84, name: 'Green Chilli', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'cauliflower', commodityId: 34, name: 'Cauliflower', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'cabbage', commodityId: 64, name: 'Cabbage', group: 'vegetable', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'apple', commodityId: 40, name: 'Apple (Golden)', group: 'fruit', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'banana', commodityId: 42, name: 'Banana', group: 'fruit', defaultUnit: 'PKR / Dozen', per100Kg: false },
  { id: 'orange', commodityId: 44, name: 'Orange', group: 'fruit', defaultUnit: 'PKR / 100 Pcs', per100Kg: false },
  { id: 'grapes', commodityId: 47, name: 'Grapes', group: 'fruit', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'mango', commodityId: 48, name: 'Mango (Chounsa / Seasonal)', group: 'fruit', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'wheat', commodityId: 1, name: 'Wheat', group: 'crop', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'rice-basmati', commodityId: 3, name: 'Rice Basmati Super (New)', group: 'crop', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
  { id: 'sugar', commodityId: 7, name: 'Sugar (Wholesale Mandi)', group: 'crop', defaultUnit: 'PKR / 100 Kg', per100Kg: true },
];

interface AmisParsedTable {
  dateLabel: string;
  unitLabel: string;
  rows: Record<string, { city: string; min: number | null; max: number | null; fqp: number | null }>;
}

const DEFAULT_PK_PRODUCE_CITIES = [
  'Lahore',
  'Faisalabad',
  'Rawalpindi',
  'Multan',
  'Gujranwala',
  'Sargodha',
  'Sahiwal',
  'Kasur',
  'Okara',
  'RahimYarKhan',
];

async function fetchAmisCommodityTable(spec: AmisCommoditySpec): Promise<AmisParsedTable | null> {
  const cacheKey = `amis:cmd:${spec.commodityId}`;
  const cached = getCached<AmisParsedTable>(cacheKey);
  if (cached) return cached;

  const url = `http://www.amis.pk/ViewPrices.aspx?searchType=0&commodityId=${spec.commodityId}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const dateMatch = html.match(/Dated:\s*([\d-]+)/i);
    const unitMatch = html.match(/All Prices are in\s*([^\]]+)\]/i);
    const dateLabel = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);
    const unitLabel = unitMatch ? unitMatch[1].replace(/specified otherwise/i, '').trim() : spec.defaultUnit;

    const rows: Record<string, { city: string; min: number | null; max: number | null; fqp: number | null }> = {};
    const trMatches = html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);
    for (const tr of trMatches) {
      const cells = [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
        c[1].replace(/<[^>]+>/g, '').replace(/&nbsp;?/gi, ' ').replace(/\s+/g, ' ').trim(),
      );
      if (cells.length >= 5 && cells[1].toLowerCase() === 'graph' && /^\d+\s+\S+/.test(cells[0])) {
        const cityRaw = cells[0].replace(/^\d+\s+/, '').trim();
        const parseNum = (s: string): number | null => {
          const n = Number(s.replace(/,/g, ''));
          return s && s !== '-' && Number.isFinite(n) && n > 0 ? n : null;
        };
        const min = parseNum(cells[2]);
        const max = parseNum(cells[3]);
        const fqp = parseNum(cells[4]);
        if (cityRaw) {
          rows[cityRaw.toLowerCase().replace(/\s+/g, '')] = { city: cityRaw, min, max, fqp };
        }
      }
    }

    const parsed: AmisParsedTable = { dateLabel, unitLabel, rows };
    setCached(cacheKey, parsed, 30 * 60 * 1000);
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchProduceMarket(country = 'Pakistan', city = 'Lahore'): Promise<ProduceMarketResponse> {
  const cleanCountry = country.trim() || 'Pakistan';
  const cleanCity = city.trim() || 'Lahore';
  const cacheKey = `produce:${cleanCountry.toLowerCase()}:${cleanCity.toLowerCase()}`;
  const cached = getCached<ProduceMarketResponse>(cacheKey);
  if (cached) return cached;

  const tables = await Promise.all(AMIS_COMMODITIES.map((spec) => fetchAmisCommodityTable(spec)));
  const isPakistan = cleanCountry.toLowerCase() === 'pakistan';
  const lookupCityKey = isPakistan ? cleanCity.toLowerCase().replace(/\s+/g, '') : 'lahore';

  const items: ProduceItemPrice[] = AMIS_COMMODITIES.map((spec, idx) => {
    const tbl = tables[idx];
    const sourceUrl = `http://www.amis.pk/ViewPrices.aspx?searchType=0&commodityId=${spec.commodityId}`;

    if (!isPakistan) {
      return {
        id: spec.id,
        name: spec.name,
        group: spec.group,
        unit: spec.defaultUnit,
        city: cleanCity,
        country: cleanCountry,
        minPrice: null,
        maxPrice: null,
        fqpPrice: null,
        perKgEstimate: null,
        currency: cleanCountry === 'United States' ? 'USD' : cleanCountry === 'United Kingdom' ? 'GBP' : cleanCountry === 'United Arab Emirates' ? 'AED' : cleanCountry === 'Saudi Arabia' ? 'SAR' : 'INR',
        dateLabel: new Date().toISOString().slice(0, 10),
        sourceName: 'Regional Local Mandi Feed Not Available',
        sourceUrl,
        status: 'unavailable',
        priceType: 'Unavailable',
      };
    }

    const row =
      tbl?.rows[lookupCityKey] ||
      Object.values(tbl?.rows ?? {}).find((r) => r.city.toLowerCase().includes(cleanCity.toLowerCase())) ||
      tbl?.rows['lahore'] ||
      Object.values(tbl?.rows ?? {}).find((r) => r.fqp !== null);

    const activeFqp = row?.fqp ?? row?.max ?? row?.min ?? null;
    return {
      id: spec.id,
      name: spec.name,
      group: spec.group,
      unit: spec.defaultUnit,
      city: row?.city || cleanCity,
      country: 'Pakistan',
      minPrice: row?.min ?? null,
      maxPrice: row?.max ?? null,
      fqpPrice: activeFqp,
      perKgEstimate: spec.per100Kg && activeFqp !== null ? Number((activeFqp / 100).toFixed(1)) : null,
      currency: 'PKR',
      dateLabel: tbl?.dateLabel || new Date().toISOString().slice(0, 10),
      sourceName: 'AMIS Punjab Official Wholesale Mandi',
      sourceUrl,
      status: activeFqp !== null ? 'live' : 'unavailable',
      priceType: activeFqp !== null ? 'Wholesale Mandi' : 'Unavailable',
    };
  });

  const payload: ProduceMarketResponse = {
    country: cleanCountry,
    city: cleanCity,
    availablePakistanCities: DEFAULT_PK_PRODUCE_CITIES,
    vegetables: items.filter((i) => i.group === 'vegetable'),
    fruits: items.filter((i) => i.group === 'fruit'),
    crops: items.filter((i) => i.group === 'crop'),
    sourceSummary: isPakistan
      ? 'Agriculture Marketing Information Service (AMIS Punjab, Govt. of Pakistan) — Daily Wholesale Auction Mandis'
      : `Local retail mandi feed for ${cleanCountry} is not integrated via free open API; select Pakistan cities for live AMIS wholesale mandi rates or review international futures below.`,
    lastUpdated: new Date().toISOString(),
    dataMode: isPakistan && items.some((i) => i.status === 'live') ? 'live' : 'unavailable',
    notice: isPakistan
      ? 'Prices reflect official wholesale auction rates (Rs/100Kg, Rs/Dozen, or Rs/100Pcs) converted to per-kg wholesale estimates. Retail neighborhood rates vary by transport and vendor margin.'
      : `Live municipal vegetable and fruit market rates are currently connected for Pakistan cities (Lahore, Faisalabad, Rawalpindi, Multan, etc.). For ${cleanCountry}, Daily Life Helper does not fabricate local retail prices.`,
  };

  setCached(cacheKey, payload, 20 * 60 * 1000);
  return payload;
}

export async function fetchMarketHistory(
  symbolRaw: string,
  rangeRaw: string,
): Promise<MarketHistoryResponse> {
  const symbol = symbolRaw.trim().toUpperCase().slice(0, 16);
  const allowedRanges: ChartRangeKey[] = ['1D', '1W', '1M', '6M', '1Y'];
  const range: ChartRangeKey = allowedRanges.includes(rangeRaw as ChartRangeKey)
    ? (rangeRaw as ChartRangeKey)
    : '1M';

  if (!/^[A-Z0-9.\-^=_]+$/.test(symbol)) {
    return {
      symbol,
      range,
      points: [],
      sourceName: 'Market History',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
    };
  }

  const cacheKey = `mkt-hist:${symbol}:${range}`;
  const cached = getCached<MarketHistoryResponse>(cacheKey);
  if (cached) return cached;

  if (symbol === 'US10Y_TREASURY') {
    const bonds = await fetchUsTreasuryYieldCurve();
    const sliceLen = range === '1D' ? 5 : range === '1W' ? 7 : range === '1M' ? 22 : range === '6M' ? 125 : 240;
    const pts = bonds.usTreasuryHistory10Y.slice(-sliceLen).map((p) => ({ label: p.date, value: p.value }));
    const payload: MarketHistoryResponse = {
      symbol,
      range,
      points: pts,
      sourceName: bonds.sourceName,
      lastUpdated: bonds.lastUpdated,
      dataMode: pts.length > 1 ? 'live' : 'unavailable',
    };
    setCached(cacheKey, payload, 30 * 60 * 1000);
    return payload;
  }

  const rangeMap: Record<ChartRangeKey, { yRange: string; interval: string }> = {
    '1D': { yRange: '1d', interval: '15m' },
    '1W': { yRange: '5d', interval: '1h' },
    '1M': { yRange: '1mo', interval: '1d' },
    '6M': { yRange: '6mo', interval: '1d' },
    '1Y': { yRange: '1y', interval: '1wk' },
  };
  const cfg = rangeMap[range];

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${cfg.yRange}&interval=${cfg.interval}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as YahooChartResponse;
    const result = json.chart?.result?.[0];
    const timestamps = result?.timestamp ?? [];
    const closes = result?.indicators?.quote?.[0]?.close ?? [];
    const points: Array<{ label: string; value: number }> = [];
    for (let i = 0; i < timestamps.length; i++) {
      const c = closes[i];
      if (typeof c === 'number' && Number.isFinite(c)) {
        const d = new Date(timestamps[i] * 1000);
        const label =
          range === '1D'
            ? d.toISOString().slice(11, 16) + ' UTC'
            : range === '1W'
              ? d.toISOString().slice(5, 16).replace('T', ' ')
              : d.toISOString().slice(0, 10);
        points.push({ label, value: Number(c.toFixed(4)) });
      }
    }
    const payload: MarketHistoryResponse = {
      symbol,
      range,
      points,
      sourceName: 'Yahoo Finance Historical Chart Feed',
      lastUpdated: new Date().toISOString(),
      dataMode: points.length > 1 ? 'delayed' : 'unavailable',
    };
    setCached(cacheKey, payload, 10 * 60 * 1000);
    return payload;
  } catch {
    return {
      symbol,
      range,
      points: [],
      sourceName: 'Market History',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
    };
  }
}

export async function fetchMarketsData(): Promise<MarketsResponse> {
  const cacheKey = 'markets:all';
  const cached = getCached<MarketsResponse>(cacheKey);
  if (cached) return cached;

  const [quotes, fx, fuelPakistan, bondsSummary, produceSnapshot] = await Promise.all([
    Promise.all(
      MARKET_SYMBOLS.map((item) =>
        item.symbol === 'KSE100.KA' ? fetchPsxKse100Quote() : fetchYahooSymbol(item.symbol, item),
      ),
    ),
    fetchCurrencyRates('USD'),
    fetchPakistanFuelPrices(),
    fetchUsTreasuryYieldCurve(),
    fetchProduceMarket('Pakistan', 'Lahore'),
  ]);

  const goldQuote = quotes.find((q) => q.symbol === 'GC=F');
  const silverQuote = quotes.find((q) => q.symbol === 'SI=F');
  const usdToPkr = fx.rates['PKR'];

  let pakistanBullion: GoldPkrRates | null = null;
  if (
    goldQuote?.price &&
    silverQuote?.price &&
    typeof usdToPkr === 'number' &&
    usdToPkr > 0
  ) {
    const TROY_OZ_GRAMS = 31.1034768;
    const TOLA_GRAMS = 11.6638038;
    const goldPerGram24k = (goldQuote.price * usdToPkr) / TROY_OZ_GRAMS;
    const silverPerGram = (silverQuote.price * usdToPkr) / TROY_OZ_GRAMS;

    const round0 = (n: number) => Math.round(n);
    pakistanBullion = {
      perGram24k: round0(goldPerGram24k),
      per10Grams24k: round0(goldPerGram24k * 10),
      perTola24k: round0(goldPerGram24k * TOLA_GRAMS),
      perTola22k: round0(goldPerGram24k * TOLA_GRAMS * (22 / 24)),
      perTola21k: round0(goldPerGram24k * TOLA_GRAMS * (21 / 24)),
      perTola18k: round0(goldPerGram24k * TOLA_GRAMS * (18 / 24)),
      perGram22k: round0(goldPerGram24k * (22 / 24)),
      perGram21k: round0(goldPerGram24k * (21 / 24)),
      perGram18k: round0(goldPerGram24k * (18 / 24)),
      silverPerGramPkr: round0(silverPerGram),
      silverPerOuncePkr: round0(silverQuote.price * usdToPkr),
      silverPerTolaPkr: round0(silverPerGram * TOLA_GRAMS),
      silverPerKgPkr: round0(silverPerGram * 1000),
      usdToPkrUsed: Number(usdToPkr.toFixed(2)),
      xauUsdUsed: goldQuote.price,
      xagUsdUsed: silverQuote.price,
      dataMode: 'derived',
      note: 'Spot-derived PKR equivalent calculated from international XAU/XAG USD spot quotes and USD/PKR interbank rate (1 Tola = 11.6638g). Local Sarafa association retail rates may include local premiums.',
      lastUpdated: new Date().toISOString(),
    };
  }

  const anyLive = quotes.some((q) => q.price !== null);
  const payload: MarketsResponse = {
    quotes,
    pakistanBullion,
    fuelPakistan,
    bondsSummary,
    produceSnapshot,
    referenceNotices: [
      {
        name: 'Pakistan Petroleum & Gas Regulatory Authority (OGRA)',
        category: 'Fuel Pump & RLNG Rates',
        status: 'Official Authority Portal + Live PSO Reference',
        officialSource: 'Oil and Gas Regulatory Authority (OGRA)',
        officialUrl: 'https://www.ogra.org.pk/',
        note: 'Pakistan domestic fuel rates displayed in the Fuel section are fetched from Pakistan State Oil (PSO) alongside official OGRA regulatory notifications.',
      },
      {
        name: 'State Bank of Pakistan & Treasury Benchmarks',
        category: 'Government Securities',
        status: 'Official Central Bank Reference',
        officialSource: 'State Bank of Pakistan (SBP)',
        officialUrl: 'https://www.sbp.org.pk/',
        note: 'US Treasury daily yields are retrieved live from Treasury.gov; Pakistan Market Treasury Bills (MTBs) & PIB auction cutoffs are published by SBP.',
      },
    ],
    sourceName: 'PSX + Yahoo Finance + ExchangeRate-API + PSO + AMIS Punjab + US Treasury',
    lastUpdated: new Date().toISOString(),
    dataMode: anyLive ? 'delayed' : 'unavailable',
    error: anyLive ? undefined : 'Market quote feeds are currently unreachable from this server.',
  };

  setCached(cacheKey, payload, 5 * 60 * 1000);
  return payload;
}

export async function fetchQuotesForTickers(tickers: string[]): Promise<Record<string, MarketQuote>> {
  const cleanTickers = tickers
    .map((t) => t.trim().toUpperCase().slice(0, 14))
    .filter((t) => /^[A-Z0-9.\-^=]+$/.test(t))
    .slice(0, 12);

  const cacheKey = `co-quotes:${cleanTickers.join(',')}`;
  const hit = getCached<Record<string, MarketQuote>>(cacheKey);
  if (hit) return hit;

  const results = await Promise.all(
    cleanTickers.map((sym) =>
      fetchYahooSymbol(sym, {
        name: sym,
        category: 'index',
        unit: 'Share Price',
        exchangeTimezone: 'Exchange Local',
        tradingHoursNote: 'Delayed equity quote',
      }),
    ),
  );
  const map: Record<string, MarketQuote> = {};
  for (const q of results) {
    map[q.symbol] = q;
  }
  setCached(cacheKey, map, 5 * 60 * 1000);
  return map;
}

interface RssSourceConfig {
  url: string;
  sourceName: string;
  category: NewsCategory;
  defaultCountry?: string;
  defaultRegion?: string;
}

const RSS_SOURCES: RssSourceConfig[] = [
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', sourceName: 'BBC World News', category: 'World' },
  { url: 'https://feeds.bbci.co.uk/news/politics/rss.xml', sourceName: 'BBC Politics', category: 'International Politics', defaultCountry: 'United Kingdom', defaultRegion: 'Europe' },
  { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', sourceName: 'BBC Business', category: 'Business' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', sourceName: 'BBC Technology', category: 'Technology' },
  { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', sourceName: 'BBC Science', category: 'Science' },
  { url: 'https://feeds.bbci.co.uk/news/education/rss.xml', sourceName: 'BBC Education', category: 'Education' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', sourceName: 'BBC Health', category: 'Health & Lifestyle' },
  { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', sourceName: 'BBC Entertainment & Arts', category: 'Entertainment' },
  { url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml', sourceName: 'BBC Sport Cricket', category: 'Cricket' },
  { url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', sourceName: 'BBC Sport Football', category: 'Sports' },
  { url: 'https://feeds.bbci.co.uk/sport/rss.xml', sourceName: 'BBC Sport', category: 'Sports' },
  { url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml', sourceName: 'ESPNcricinfo', category: 'Cricket' },
  { url: 'https://www.dawn.com/feeds/home', sourceName: 'Dawn Pakistan', category: 'Pakistan', defaultCountry: 'Pakistan', defaultRegion: 'Pakistan' },
];

interface YoutubeAtomSourceConfig {
  channelId: string;
  sourceName: string;
  category: NewsCategory;
  defaultCountry?: string;
  defaultRegion?: string;
}

const YOUTUBE_ATOM_CHANNELS: YoutubeAtomSourceConfig[] = [
  { channelId: 'UC16niRr50-MSBwiO3YDb3RA', sourceName: 'BBC News Video', category: 'World' },
  { channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg', sourceName: 'Al Jazeera English Video', category: 'World' },
  { channelId: 'UCknLrEdhRCp1aegoMqRaCZg', sourceName: 'DW News Video', category: 'World' },
  { channelId: 'UCaxR-D8FjZ-2otbU0_Y2grg', sourceName: 'DawnNews TV', category: 'Pakistan', defaultCountry: 'Pakistan', defaultRegion: 'Pakistan' },
  { channelId: 'UCLA_DiR1FfKNvjuUpBHmylQ', sourceName: 'NASA Official Video', category: 'Science' },
  { channelId: 'UCAuUUnT6oDeKwE6v1NGQxug', sourceName: 'TED Talks Video', category: 'Education' },
  { channelId: 'UCgRQHK8Ttr1j9xCEpCAlgbQ', sourceName: 'Variety Entertainment Video', category: 'Entertainment' },
];

function classifyNewsCategory(base: NewsCategory, title: string, summary: string): NewsCategory {
  let category: NewsCategory = base;
  const lowerTitle = `${title} ${summary}`.toLowerCase();

  if (/\b(earthquake|flood|wildfire|crash|derail|plane crash|emergency alert|cyclone|landslide|explosion|rescue)\b/i.test(lowerTitle)) {
    category = 'Accident & Emergency';
  } else if ((category === 'Technology' || category === 'World' || category === 'Education') && /\b(ai|artificial intelligence|llm|openai|gemini|claude|neural|robot|deepmind)\b/i.test(lowerTitle)) {
    category = 'AI';
  } else if (/\b(agriculture|wheat|rice crop|farmer|harvest|grain|fertilizer|food prices|cotton)\b/i.test(lowerTitle)) {
    category = 'Agriculture';
  } else if (/\b(crude oil|brent|natural gas|opec|petrol|diesel|refinery|solar power|electricity grid|lng|energy)\b/i.test(lowerTitle)) {
    category = 'Energy';
  } else if (/\b(tourism|airline|airport|visa|travel|cruise|hotel|unesco heritage)\b/i.test(lowerTitle)) {
    category = 'Travel & Tourism';
  } else if (category === 'Business' && /\b(stock|markets?|gold|oil|bitcoin|shares|wall street|ftse|inflation|interest rate|imf|central bank|bank)\b/i.test(lowerTitle)) {
    category = 'Financial';
  } else if (category === 'Science' && /\b(climate|emissions|environment|solar|glacier|wildfire|warming|conservation)\b/i.test(lowerTitle)) {
    category = 'Environment';
  } else if (category === 'World' && /\b(election|parliament|summit|treaty|diplomacy|president|prime minister|senate|nato|un )\b/i.test(lowerTitle)) {
    category = 'International Politics';
  } else if (category === 'Sports' && /\b(cricket|t20|odi|test match|psl|ipl|babar|pcb|icc)\b/i.test(lowerTitle)) {
    category = 'Cricket';
  }
  return category;
}

function extractRssThumbnail(entry: Record<string, unknown>): string | undefined {
  const mediaThumb = entry['media:thumbnail'] as { '@_url'?: string } | undefined;
  const mediaContent = entry['media:content'] as { '@_url'?: string } | undefined;
  const enclosure = entry['enclosure'] as { '@_url'?: string; '@_type'?: string } | undefined;
  const candidate =
    mediaThumb?.['@_url'] ||
    mediaContent?.['@_url'] ||
    (enclosure?.['@_type']?.startsWith('image/') ? enclosure['@_url'] : undefined);
  const safe = sanitizeHttpUrl(candidate);
  return safe || undefined;
}

async function parseSingleRss(cfg: RssSourceConfig): Promise<NewsItem[]> {
  try {
    const res = await fetch(cfg.url, {
      headers: { 'User-Agent': 'DailyLifeHelper/1.0 (+https://dailylifehelper.local)' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const parsed = xmlParser.parse(xml) as {
      rss?: { channel?: { item?: unknown } };
    };
    const rawItems = parsed?.rss?.channel?.item;
    const list = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

    const nowMs = Date.now();
    return list.slice(0, 10).flatMap((entry: Record<string, unknown>, idx: number): NewsItem[] => {
      const title = stripHtmlTags(entry.title);
      const summary = stripHtmlTags(entry.description).slice(0, 240);
      const url = sanitizeHttpUrl(entry.link);
      if (!title || !url) return [];

      const pubRaw = typeof entry.pubDate === 'string' ? entry.pubDate : '';
      const parsedDate = pubRaw ? new Date(pubRaw) : new Date();
      const validTime = !Number.isNaN(parsedDate.getTime()) ? parsedDate : new Date();
      const publishedAt = validTime.toISOString();
      const ageHours = (nowMs - validTime.getTime()) / (1000 * 60 * 60);

      const category = classifyNewsCategory(cfg.category, title, summary);
      const geo = inferGeo(`${title} ${summary}`, cfg.defaultCountry ?? 'International', cfg.defaultRegion ?? 'Worldwide');
      const isBreaking = ageHours >= 0 && ageHours <= 18 && ['World', 'Pakistan', 'International Politics', 'Accident & Emergency', 'Business', 'Financial'].includes(category);

      let badge: NewsItem['badge'] = 'Verified';
      if (ageHours >= 0 && ageHours <= 4) badge = 'Developing';
      else if (ageHours > 4 && ageHours <= 16) badge = 'Updated';

      const rssThumb = extractRssThumbnail(entry);
      const enclosure = entry['enclosure'] as { '@_url'?: string; '@_type'?: string } | undefined;
      const directVideoUrl = enclosure?.['@_type']?.startsWith('video/') ? sanitizeHttpUrl(enclosure['@_url']) : undefined;

      return [
        {
          id: `${cfg.sourceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}-${Buffer.from(url).toString('base64').slice(0, 8)}`,
          title,
          summary: summary || 'Open the verified publisher article for complete reporting.',
          category,
          country: geo.country,
          region: geo.region,
          sourceName: cfg.sourceName,
          url,
          publishedAt,
          verifiedAt: new Date().toISOString(),
          isBreaking,
          badge,
          image: rssThumb,
          isIllustrativeVisual: !rssThumb,
          videoUrl: directVideoUrl,
          videoStatus: directVideoUrl ? 'available' : 'unavailable',
        },
      ];
    });
  } catch {
    return [];
  }
}

async function fetchYouTubeChannelAtom(cfg: YoutubeAtomSourceConfig): Promise<NewsItem[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(cfg.channelId)}`, {
      headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const parsed = xmlParser.parse(xml) as {
      feed?: { entry?: unknown };
    };
    const rawEntries = parsed?.feed?.entry;
    const list = Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : [];
    const nowMs = Date.now();

    return list.slice(0, 6).flatMap((entry: Record<string, unknown>): NewsItem[] => {
      const videoIdRaw = typeof entry['yt:videoId'] === 'string' ? entry['yt:videoId'].trim() : '';
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoIdRaw)) return [];

      const title = stripHtmlTags(entry.title).replace(/\s+/g, ' ').trim();
      if (!title) return [];

      const mediaGroup = entry['media:group'] as Record<string, unknown> | undefined;
      const rawDesc = mediaGroup ? stripHtmlTags(mediaGroup['media:description']) : '';
      const summary = rawDesc.replace(/\s+/g, ' ').trim().slice(0, 220);

      const thumbObj = mediaGroup?.['media:thumbnail'] as { '@_url'?: string } | undefined;
      const thumbUrl = sanitizeHttpUrl(thumbObj?.['@_url']) || `https://i.ytimg.com/vi/${videoIdRaw}/hqdefault.jpg`;

      const pubRaw = typeof entry.published === 'string' ? entry.published : '';
      const dt = pubRaw ? new Date(pubRaw) : new Date();
      const validTime = !Number.isNaN(dt.getTime()) ? dt : new Date();
      const ageHours = (nowMs - validTime.getTime()) / (1000 * 60 * 60);

      const category = classifyNewsCategory(cfg.category, title, summary);
      const geo = inferGeo(`${title} ${summary}`, cfg.defaultCountry ?? 'International', cfg.defaultRegion ?? 'Worldwide');
      const watchUrl = `https://www.youtube.com/watch?v=${videoIdRaw}`;
      const embedUrl = `https://www.youtube-nocookie.com/embed/${videoIdRaw}?rel=0`;

      return [
        {
          id: `yt-${cfg.channelId.slice(0, 6)}-${videoIdRaw}`,
          title,
          summary: summary || `Official video broadcast from ${cfg.sourceName}. Watch in-app or on the publisher channel.`,
          category,
          country: geo.country,
          region: geo.region,
          sourceName: cfg.sourceName,
          url: watchUrl,
          publishedAt: validTime.toISOString(),
          verifiedAt: new Date().toISOString(),
          isBreaking: ageHours >= 0 && ageHours <= 12 && ['World', 'Pakistan', 'Accident & Emergency'].includes(category),
          badge: ageHours <= 6 ? 'Developing' : 'Verified',
          image: thumbUrl,
          isIllustrativeVisual: false,
          videoId: videoIdRaw,
          videoUrl: watchUrl,
          videoEmbedUrl: embedUrl,
          videoStatus: 'available',
        },
      ];
    });
  } catch {
    return [];
  }
}

async function fetchHackerNewsAi(): Promise<NewsItem[]> {
  try {
    const res = await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=10', {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      hits?: Array<{
        objectID: string;
        title?: string;
        url?: string;
        created_at?: string;
        points?: number;
      }>;
    };
    return (json.hits ?? []).flatMap((h): NewsItem[] => {
      const url = sanitizeHttpUrl(h.url);
      if (!h.title || !url) return [];
      const isAi = /\b(ai|llm|gpt|model|neural|gemini|claude|ml)\b/i.test(h.title);
      return [
        {
          id: `hn-${h.objectID}`,
          title: h.title,
          summary: `Featured technical publication (${h.points ?? 0} community points). Open the publisher link for full documentation.`,
          category: isAi ? 'AI' : 'Technology',
          country: 'International',
          region: 'North America',
          sourceName: 'Hacker News / Publisher Link',
          url,
          publishedAt: h.created_at ?? new Date().toISOString(),
          verifiedAt: new Date().toISOString(),
          isBreaking: false,
          badge: (h.points ?? 0) >= 150 ? 'Trending' : 'Verified',
          isIllustrativeVisual: true,
          videoStatus: 'unavailable',
        },
      ];
    });
  } catch {
    return [];
  }
}

export async function fetchNewsFeed(
  categoryFilter?: string,
  query?: string,
  regionFilter?: string,
  dateFilter?: string,
): Promise<NewsResponse> {
  const cacheKey = 'news:aggregated_v3';
  let allItems = getCached<NewsItem[]>(cacheKey);

  if (!allItems) {
    const [rssResults, ytResults, hnResults] = await Promise.all([
      Promise.all(RSS_SOURCES.map(parseSingleRss)),
      Promise.all(YOUTUBE_ATOM_CHANNELS.map(fetchYouTubeChannelAtom)),
      fetchHackerNewsAi(),
    ]);
    const combined = [...rssResults.flat(), ...ytResults.flat(), ...hnResults];
    const seenUrls = new Set<string>();
    const seenTitles = new Set<string>();
    allItems = combined
      .filter((item) => {
        const cleanTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
        if (seenUrls.has(item.url) || seenTitles.has(cleanTitle)) return false;
        seenUrls.add(item.url);
        seenTitles.add(cleanTitle);
        return true;
      })
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (allItems.length > 0) {
      setCached(cacheKey, allItems, 12 * 60 * 1000);
    }
  }

  let filtered = allItems;

  if (categoryFilter && categoryFilter !== 'All') {
    if (categoryFilter.toLowerCase() === 'breaking' || categoryFilter.toLowerCase() === 'breaking news') {
      filtered = filtered.filter((item) => item.isBreaking);
    } else if (categoryFilter.toLowerCase() === 'business') {
      filtered = filtered.filter((item) => ['Business', 'Financial', 'Economy'].includes(item.category));
    } else {
      filtered = filtered.filter((item) => item.category.toLowerCase() === categoryFilter.toLowerCase());
    }
  }

  if (regionFilter && regionFilter !== 'Worldwide' && regionFilter !== 'All') {
    filtered = filtered.filter(
      (item) =>
        item.region?.toLowerCase() === regionFilter.toLowerCase() ||
        item.country?.toLowerCase() === regionFilter.toLowerCase(),
    );
  }

  if (dateFilter && dateFilter !== 'all') {
    const now = Date.now();
    const maxHours = dateFilter === '24h' ? 24 : dateFilter === '7d' ? 168 : dateFilter === '30d' ? 720 : 99999;
    filtered = filtered.filter((item) => {
      const diffHours = (now - new Date(item.publishedAt).getTime()) / (1000 * 60 * 60);
      return diffHours <= maxHours;
    });
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q) ||
        (item.country?.toLowerCase().includes(q) ?? false),
    );
  }

  return {
    items: filtered,
    sourceSummary: 'BBC News & Video, Al Jazeera, DW News, Dawn & DawnNews TV, ESPNcricinfo, NASA, TED, Variety, Hacker News',
    lastUpdated: new Date().toISOString(),
    dataMode: allItems.length > 0 ? 'live' : 'unavailable',
    error: allItems.length === 0 ? 'Live news RSS and video feeds are currently unreachable.' : undefined,
  };
}

export async function fetchEmergencyIncidents(regionFilter?: string, typeFilter?: string): Promise<EmergenciesResponse> {
  const cacheKey = 'emergencies:all';
  let incidents = getCached<EmergencyIncident[]>(cacheKey);

  if (!incidents) {
    const list: EmergencyIncident[] = [];

    // 1. USGS Earthquakes M4.5+ (last 24 hours)
    try {
      const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', {
        signal: AbortSignal.timeout(7000),
      });
      if (res.ok) {
        const geo = (await res.json()) as {
          features?: Array<{
            id: string;
            properties: {
              title?: string;
              place?: string;
              mag?: number;
              time?: number;
              updated?: number;
              url?: string;
              tsunami?: number;
              alert?: string | null;
            };
            geometry?: { coordinates?: [number, number, number] };
          }>;
        };
        for (const f of (geo.features ?? []).slice(0, 12)) {
          const url = sanitizeHttpUrl(f.properties.url);
          if (!f.properties.title || !url) continue;
          const mag = f.properties.mag ?? 4.5;
          const depth = f.geometry?.coordinates?.[2];
          const place = f.properties.place ?? 'International Seismic Zone';
          const locGeo = inferGeo(place, 'International', 'Worldwide');
          const pub = f.properties.time ? new Date(f.properties.time).toISOString() : new Date().toISOString();
          const upd = f.properties.updated ? new Date(f.properties.updated).toISOString() : pub;
          list.push({
            id: `usgs-${f.id}`,
            title: f.properties.title,
            summary: `Measured magnitude ${mag.toFixed(1)} seismic event${typeof depth === 'number' ? ` at ${depth.toFixed(1)} km depth` : ''}${f.properties.tsunami ? ' (tsunami bulletin issued)' : ''}. Source: USGS Earthquake Hazards Program.`,
            incidentType: 'Earthquake',
            location: place,
            country: locGeo.country,
            region: locGeo.region,
            severity: mag >= 6.0 ? 'Severe' : mag >= 5.2 ? 'Moderate' : 'Advisory',
            status: 'Verified',
            sourceName: 'U.S. Geological Survey (USGS)',
            url,
            publishedAt: pub,
            updatedAt: upd,
            isIllustrativeVisual: true,
          });
        }
      }
    } catch {
      // Skip if unreachable
    }

    // 2. GDACS Global Disaster Alerts RSS
    try {
      const res = await fetch('https://www.gdacs.org/xml/rss.xml', {
        signal: AbortSignal.timeout(7000),
      });
      if (res.ok) {
        const xml = await res.text();
        const parsed = xmlParser.parse(xml) as { rss?: { channel?: { item?: unknown } } };
        const raw = parsed?.rss?.channel?.item;
        const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
        for (const entry of arr.slice(0, 10) as Array<Record<string, unknown>>) {
          const title = stripHtmlTags(entry.title);
          const summary = stripHtmlTags(entry.description).slice(0, 260);
          const url = sanitizeHttpUrl(entry.link);
          if (!title || !url) continue;
          const pubRaw = typeof entry.pubDate === 'string' ? entry.pubDate : '';
          const dt = pubRaw ? new Date(pubRaw) : new Date();
          const publishedAt = Number.isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString();
          const lower = `${title} ${summary}`.toLowerCase();
          let incidentType: EmergencyIncident['incidentType'] = 'Public Safety';
          if (lower.includes('earthquake')) incidentType = 'Earthquake';
          else if (lower.includes('flood')) incidentType = 'Flood & Storm';
          else if (lower.includes('cyclone') || lower.includes('hurricane') || lower.includes('typhoon')) incidentType = 'Cyclone & Weather';
          else if (lower.includes('fire') || lower.includes('drought')) incidentType = 'Wildfire';
          const locGeo = inferGeo(`${title} ${summary}`);
          const severity: EmergencyIncident['severity'] = lower.includes('red alert') ? 'Severe' : lower.includes('orange') ? 'Moderate' : 'Advisory';
          list.push({
            id: `gdacs-${Buffer.from(url).toString('base64').slice(0, 10)}`,
            title,
            summary: summary || 'Official humanitarian & disaster monitoring bulletin from GDACS.',
            incidentType,
            location: locGeo.country,
            country: locGeo.country,
            region: locGeo.region,
            severity,
            status: 'Verified',
            sourceName: 'GDACS (UN / European Commission)',
            url,
            publishedAt,
            updatedAt: new Date().toISOString(),
            isIllustrativeVisual: true,
          });
        }
      }
    } catch {
      // Skip if unreachable
    }

    // 3. Verified Accident / Emergency reports from BBC & Dawn RSS (last 7 days only)
    const newsRes = await fetchNewsFeed('Accident & Emergency');
    const cutoffMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
    for (const item of newsRes.items) {
      if (new Date(item.publishedAt).getTime() < cutoffMs) continue;
      const l = `${item.title} ${item.summary}`.toLowerCase();
      let incidentType: EmergencyIncident['incidentType'] = 'Public Safety';
      if (/\b(train|railway|derail|aviation|flight|aircraft|plane)\b/.test(l)) incidentType = 'Railway & Aviation';
      else if (/\b(highway|motorway|road|traffic|bus|collision|crash)\b/.test(l)) incidentType = 'Road & Traffic';
      else if (/\b(flood|monsoon|storm|landslide)\b/.test(l)) incidentType = 'Flood & Storm';
      else if (/\b(fire|wildfire|blaze)\b/.test(l)) incidentType = 'Wildfire';
      else if (/\b(earthquake|tremor)\b/.test(l)) incidentType = 'Earthquake';

      list.push({
        id: `news-em-${item.id}`,
        title: item.title,
        summary: item.summary,
        incidentType,
        location: item.country ?? 'International',
        country: item.country ?? 'International',
        region: item.region ?? 'Worldwide',
        severity: 'Moderate',
        status: item.badge === 'Developing' ? 'Developing' : 'Updated',
        sourceName: item.sourceName,
        url: item.url,
        publishedAt: item.publishedAt,
        updatedAt: item.verifiedAt ?? item.publishedAt,
        isIllustrativeVisual: true,
      });
    }

    incidents = list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    if (incidents.length > 0) {
      setCached(cacheKey, incidents, 10 * 60 * 1000);
    }
  }

  let filtered = incidents;
  if (regionFilter && regionFilter !== 'Worldwide' && regionFilter !== 'All') {
    filtered = filtered.filter(
      (i) => i.region.toLowerCase() === regionFilter.toLowerCase() || i.country.toLowerCase() === regionFilter.toLowerCase(),
    );
  }
  if (typeFilter && typeFilter !== 'All') {
    filtered = filtered.filter((i) => i.incidentType === typeFilter);
  }

  return {
    items: filtered,
    sourceSummary: 'USGS Earthquake Hazards Program, GDACS (UN/EU), Dawn Pakistan & BBC News',
    lastUpdated: new Date().toISOString(),
    dataMode: incidents.length > 0 ? 'live' : 'unavailable',
    error: incidents.length === 0 ? 'Emergency feed providers are currently unreachable.' : undefined,
  };
}

export async function fetchSportsCenter(): Promise<SportsResponse> {
  const cacheKey = 'sports:center_v2';
  const hit = getCached<SportsResponse>(cacheKey);
  if (hit) return hit;

  const liveScores: SportsScoreItem[] = [];

  // 1. ESPNcricinfo Live Scores & Fixtures RSS
  let cricketCount = 0;
  try {
    const res = await fetch('https://static.cricinfo.com/rss/livescores.xml', {
      headers: { 'User-Agent': 'Mozilla/5.0 DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(9000),
    });
    if (res.ok) {
      const xml = await res.text();
      const parsed = xmlParser.parse(xml) as { rss?: { channel?: { pubDate?: string; item?: unknown } } };
      const feedPub = parsed?.rss?.channel?.pubDate ? new Date(parsed.rss.channel.pubDate).toISOString() : new Date().toISOString();
      const raw = parsed?.rss?.channel?.item;
      const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
      for (const [idx, entry] of (arr as Array<Record<string, unknown>>).slice(0, 16).entries()) {
        const title = stripHtmlTags(entry.title).replace(/\s+/g, ' ').trim();
        const desc = stripHtmlTags(entry.description).replace(/\s+/g, ' ').trim();
        const url = sanitizeHttpUrl(entry.link);
        if (!title || !url) continue;

        const isLive = title.includes('*');
        const hasScores = /\d+\/\d+|\b\d+\s*\*/.test(title);
        const matchState: SportsScoreItem['matchState'] = isLive
          ? 'live'
          : hasScores
            ? 'completed'
            : 'upcoming';

        const parts = title.split(/\s+v\s+/i);
        const rawA = parts[0]?.trim() || title;
        const rawB = parts[1]?.trim() || '';
        const teamA = rawA.replace(/\s*\d.*$/, '').trim() || rawA;
        const teamB = rawB.replace(/\s*\d.*$/, '').trim() || rawB;
        const scoreAMatch = rawA.match(/(\d+\/\d+(?:\s*&\s*\d+\/\d+)?\s*\*?)/);
        const scoreBMatch = rawB.match(/(\d+\/\d+(?:\s*&\s*\d+\/\d+)?\s*\*?)/);

        liveScores.push({
          id: `cric-score-${idx}`,
          title,
          teamA,
          teamB,
          scoreA: scoreAMatch?.[1]?.trim(),
          scoreB: scoreBMatch?.[1]?.trim(),
          statusText:
            matchState === 'live'
              ? 'Live Match In Progress'
              : matchState === 'completed'
                ? 'Completed Scorecard'
                : 'Upcoming / Scheduled Fixture',
          matchState,
          isLive,
          sport: 'Cricket',
          tournament: 'ESPNcricinfo International & Domestic',
          detailText:
            desc && desc !== title
              ? desc
              : matchState === 'live'
                ? 'Active match innings with live runs and wickets updated via ESPNcricinfo.'
                : matchState === 'completed'
                  ? 'Completed cricket scorecard retrieved from ESPNcricinfo match feed.'
                  : 'Scheduled cricket fixture on ESPNcricinfo; toss and live scores appear once play begins.',
          sourceName: 'ESPNcricinfo Live Scores RSS',
          url,
          publishedAt: feedPub,
        });
        cricketCount += 1;
      }
    }
  } catch {
    // Fallback gracefully
  }

  // 2. ESPN Public Football Scoreboards (Premier League & UEFA Champions League)
  const footballFeeds: Array<{ url: string; leagueLabel: string }> = [
    { url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard', leagueLabel: 'English Premier League' },
    { url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard', leagueLabel: 'UEFA Champions League' },
  ];

  await Promise.all(
    footballFeeds.map(async (cfg) => {
      try {
        const res = await fetch(cfg.url, {
          headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          leagues?: Array<{ name?: string }>;
          events?: Array<{
            id?: string;
            name?: string;
            date?: string;
            links?: Array<{ href?: string }>;
            status?: { type?: { state?: string; detail?: string; shortDetail?: string } };
            competitions?: Array<{
              venue?: { fullName?: string; address?: { city?: string } };
              competitors?: Array<{
                homeAway?: string;
                score?: string;
                team?: { shortDisplayName?: string; displayName?: string };
              }>;
            }>;
          }>;
        };
        const leagueName = json.leagues?.[0]?.name || cfg.leagueLabel;
        for (const ev of (json.events ?? []).slice(0, 8)) {
          const comp = ev.competitions?.[0];
          const home = comp?.competitors?.find((c) => c.homeAway === 'home') ?? comp?.competitors?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away') ?? comp?.competitors?.[1];
          const teamA = home?.team?.shortDisplayName || home?.team?.displayName || ev.name || 'Home';
          const teamB = away?.team?.shortDisplayName || away?.team?.displayName || 'Away';
          const rawState = ev.status?.type?.state;
          const matchState: SportsScoreItem['matchState'] =
            rawState === 'in' ? 'live' : rawState === 'post' ? 'completed' : 'upcoming';
          const detail = ev.status?.type?.shortDetail || ev.status?.type?.detail || 'Scheduled';
          const showScore = matchState !== 'upcoming';
          const scoreA = showScore ? home?.score : undefined;
          const scoreB = showScore ? away?.score : undefined;
          const url = sanitizeHttpUrl(ev.links?.[0]?.href) || 'https://www.espn.com/soccer/scoreboard';
          const venueParts = [comp?.venue?.fullName, comp?.venue?.address?.city].filter(Boolean);

          liveScores.push({
            id: `espn-fb-${ev.id || `${teamA}-${teamB}`}`,
            title: showScore && scoreA !== undefined && scoreB !== undefined
              ? `${teamA} ${scoreA} - ${scoreB} ${teamB}`
              : `${teamA} vs ${teamB}`,
            teamA,
            teamB,
            scoreA,
            scoreB,
            statusText: matchState === 'live' ? `Live · ${detail}` : matchState === 'completed' ? `Result · ${detail}` : `Upcoming · ${detail}`,
            matchState,
            isLive: matchState === 'live',
            sport: 'Football',
            tournament: leagueName,
            venue: venueParts.length > 0 ? venueParts.join(', ') : undefined,
            detailText: ev.status?.type?.detail || `${leagueName} fixture`,
            sourceName: 'ESPN Football Scoreboard',
            url,
            publishedAt: ev.date ? new Date(ev.date).toISOString() : new Date().toISOString(),
          });
        }
      } catch {
        // Non-fatal
      }
    }),
  );

  const stateRank: Record<SportsScoreItem['matchState'], number> = { live: 0, upcoming: 1, completed: 2 };
  liveScores.sort((a, b) => stateRank[a.matchState] - stateRank[b.matchState]);

  const [cricketNewsRes, sportsNewsRes] = await Promise.all([
    fetchNewsFeed('Cricket'),
    fetchNewsFeed('Sports'),
  ]);

  const footballNews = sportsNewsRes.items.filter((n) => n.sourceName.includes('Football') || /\b(football|premier league|champions league|fifa|uefa|goal|manager)\b/i.test(n.title));
  const otherSportsNews = sportsNewsRes.items.filter((n) => !footballNews.some((f) => f.id === n.id));

  const payload: SportsResponse = {
    liveScores,
    cricketNews: cricketNewsRes.items.slice(0, 12),
    footballNews: footballNews.slice(0, 9),
    otherSportsNews: otherSportsNews.slice(0, 9),
    sourceSummary: 'ESPNcricinfo Live Scores RSS, ESPN Public Football Scoreboards, BBC Sport Cricket & Football',
    lastUpdated: new Date().toISOString(),
    dataMode: liveScores.length > 0 || cricketNewsRes.items.length > 0 ? 'live' : 'unavailable',
  };

  setCached(cacheKey, payload, cricketCount > 0 ? 2 * 60 * 1000 : 20 * 1000);
  return payload;
}

export async function fetchJobsFeed(categoryFilter?: string, regionFilter?: string, query?: string): Promise<JobsResponse> {
  const cacheKey = 'jobs:aggregated';
  let allJobs = getCached<JobPostingItem[]>(cacheKey);

  if (!allJobs) {
    const items: JobPostingItem[] = [];

    // 1. Remotive Verified Remote Jobs API
    try {
      const res = await fetch('https://remotive.com/api/remote-jobs?limit=30', {
        signal: AbortSignal.timeout(7000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          jobs?: Array<{
            id: number;
            url?: string;
            title?: string;
            company_name?: string;
            category?: string;
            job_type?: string;
            publication_date?: string;
            candidate_required_location?: string;
            salary?: string;
          }>;
        };
        for (const j of json.jobs ?? []) {
          const applyUrl = sanitizeHttpUrl(j.url);
          if (!j.title || !j.company_name || !applyUrl) continue;
          const catRaw = (j.category ?? '').toLowerCase();
          let cat: JobPostingItem['category'] = 'Remote / WFH';
          if (/software|dev|data|qa|devops|cyber|product/.test(catRaw)) cat = 'Technology';
          else if (/finance|legal/.test(catRaw)) cat = 'Banking & Finance';
          else if (/education|teaching|writing/.test(catRaw)) cat = 'Education';
          else if (/medical|health/.test(catRaw)) cat = 'Healthcare';
          else if (/business|sales|marketing|hr|customer/.test(catRaw)) cat = 'Business & Operations';

          const loc = j.candidate_required_location || 'Worldwide Remote';
          const geo = inferGeo(loc, loc, loc.toLowerCase().includes('europe') ? 'Europe' : loc.toLowerCase().includes('usa') || loc.toLowerCase().includes('america') ? 'North America' : 'Worldwide');

          items.push({
            id: `remotive-${j.id}`,
            title: j.title,
            company: j.company_name,
            country: loc,
            city: 'Remote',
            region: geo.region,
            category: cat,
            employmentType: j.job_type ? j.job_type.replace(/_/g, ' ') : 'Full-time',
            qualifications: `Verified ${j.category ?? 'Remote'} role; inspect full requirements on employer posting.`,
            salary: j.salary && j.salary.trim() ? j.salary.trim() : 'Not publicly disclosed by employer',
            deadline: 'Open until filled (check source link)',
            applyUrl,
            publishedAt: j.publication_date ? new Date(j.publication_date).toISOString() : new Date().toISOString(),
            sourceName: 'Remotive Verified Job Board',
            verificationStatus: 'Active Feed Listing',
          });
        }
      }
    } catch {
      // Skip if unreachable
    }

    // 2. Arbeitnow International Job Board API
    try {
      const res = await fetch('https://www.arbeitnow.com/api/job-board-api', {
        signal: AbortSignal.timeout(7000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{
            slug: string;
            company_name?: string;
            title?: string;
            remote?: boolean;
            url?: string;
            tags?: string[];
            job_types?: string[];
            location?: string;
            created_at?: number;
          }>;
        };
        for (const j of (json.data ?? []).slice(0, 25)) {
          const applyUrl = sanitizeHttpUrl(j.url);
          if (!j.title || !j.company_name || !applyUrl) continue;
          const tagsStr = `${j.title} ${(j.tags ?? []).join(' ')}`.toLowerCase();
          let cat: JobPostingItem['category'] = 'International';
          if (/\b(intern|working student|werkstudent|trainee)\b/.test(tagsStr)) cat = 'Internships';
          else if (/\b(engineer|mechanical|electrical|civil|industrial)\b/.test(tagsStr)) cat = 'Engineering';
          else if (/\b(software|developer|react|python|cloud|ai|it|tech)\b/.test(tagsStr)) cat = 'Technology';
          else if (/\b(finance|accounting|bank|audit)\b/.test(tagsStr)) cat = 'Banking & Finance';
          else if (/\b(health|nurse|medical|pharma)\b/.test(tagsStr)) cat = 'Healthcare';
          else if (j.remote) cat = 'Remote / WFH';

          items.push({
            id: `arbeitnow-${j.slug.slice(0, 28)}`,
            title: j.title,
            company: j.company_name,
            country: j.remote ? 'Europe / Remote' : 'Germany / Europe',
            city: j.location || 'Europe',
            region: 'Europe',
            category: cat,
            employmentType: j.job_types?.[0] || (j.remote ? 'Remote' : 'On-site / Hybrid'),
            qualifications: (j.tags ?? []).slice(0, 3).join(', ') || 'See original employer listing',
            salary: 'Not publicly disclosed by employer',
            deadline: 'Check active employer link',
            applyUrl,
            publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString(),
            sourceName: 'Arbeitnow International Jobs',
            verificationStatus: 'Active Feed Listing',
          });
        }
      }
    } catch {
      // Skip if unreachable
    }

    allJobs = items.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    if (allJobs.length > 0) {
      setCached(cacheKey, allJobs, 25 * 60 * 1000);
    }
  }

  let filtered = allJobs;
  if (categoryFilter && categoryFilter !== 'All') {
    filtered = filtered.filter((j) => j.category.toLowerCase() === categoryFilter.toLowerCase());
  }
  if (regionFilter && regionFilter !== 'Worldwide' && regionFilter !== 'All') {
    filtered = filtered.filter(
      (j) =>
        j.region.toLowerCase() === regionFilter.toLowerCase() ||
        j.country.toLowerCase().includes(regionFilter.toLowerCase()),
    );
  }
  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    filtered = filtered.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.country.toLowerCase().includes(q) ||
        j.qualifications.toLowerCase().includes(q),
    );
  }

  return {
    items: filtered,
    sourceSummary: 'Remotive Verified Remote API & Arbeitnow International Board + Official Pakistan Portals',
    lastUpdated: new Date().toISOString(),
    dataMode: allJobs.length > 0 ? 'live' : 'unavailable',
    error: allJobs.length === 0 ? 'Live external job boards are currently unreachable; official government and scholarship portals remain accessible below.' : undefined,
  };
}

export async function fetchTrendingGlobal(): Promise<TrendingResponse> {
  const cacheKey = 'trending:global';
  const hit = getCached<TrendingResponse>(cacheKey);
  if (hit) return hit;

  const [markets, news, emergencies, sports] = await Promise.all([
    fetchMarketsData(),
    fetchNewsFeed('All'),
    fetchEmergencyIncidents(),
    fetchSportsCenter(),
  ]);

  const items: TrendingItem[] = [];

  // Market Top Movers: Gold, Oil, Crypto, Stocks
  const pickMarket = (symbol: string, topic: string, image: string) => {
    const q = markets.quotes.find((x) => x.symbol === symbol);
    if (!q || q.price === null) return;
    const sign = (q.changePercent ?? 0) >= 0 ? '+' : '';
    items.push({
      id: `tr-mkt-${symbol}`,
      topic,
      title: `${q.name}: ${q.currency} ${q.price.toLocaleString('en-US')} (${sign}${q.changePercent ?? 0}%)`,
      explanation: `Active ${q.marketState} session price movement (${q.unit}) tracked from ${q.sourceName}.`,
      marketOrCountry: q.exchangeTimezone ?? 'Global Markets',
      sourceName: q.sourceName,
      url: '/markets',
      isExternal: false,
      publishedAt: q.lastUpdated,
      indicator: Math.abs(q.changePercent ?? 0) >= 1.5 ? 'Trending' : 'Updated',
      image,
    });
  };

  pickMarket('GC=F', 'Gold Markets', '/src/assets/images/category_markets_finance_1795780655156.jpg');
  pickMarket('SI=F', 'Silver Markets', '/src/assets/images/category_markets_finance_1795780655156.jpg');
  pickMarket('BZ=F', 'Oil Markets', '/src/assets/images/poster_global_business_finance_1795782224544.jpg');
  pickMarket('BTC-USD', 'Cryptocurrency', '/src/assets/images/category_tech_ai_1795780656237.jpg');
  pickMarket('^GSPC', 'Stock Markets', '/src/assets/images/poster_global_business_finance_1795782224544.jpg');
  pickMarket('KSE100.KA', 'Pakistan Stock Exchange', '/src/assets/images/poster_global_business_finance_1795782224544.jpg');

  // News Topics across Categories
  const pickNews = (cats: NewsCategory[], topic: string, image: string) => {
    const match = news.items.find((n) => cats.includes(n.category) && !items.some((x) => x.url === n.url));
    if (!match) return;
    items.push({
      id: `tr-news-${match.id}`,
      topic,
      title: match.title,
      explanation: match.summary,
      marketOrCountry: match.country ?? 'Worldwide',
      sourceName: match.sourceName,
      url: match.url,
      isExternal: true,
      publishedAt: match.publishedAt,
      indicator: match.isBreaking ? 'Developing' : 'Verified',
      image: match.image || image,
    });
  };

  pickNews(['AI', 'Technology'], 'Technology & AI', '/src/assets/images/poster_tech_future_info_1795782225612.jpg');
  pickNews(['International Politics', 'World'], 'International Politics', '/src/assets/images/poster_global_news_connectivity_1795782225318.jpg');
  pickNews(['Business', 'Financial', 'Economy'], 'International Business & Companies', '/src/assets/images/poster_companies_profiles_1795784132959.jpg');
  pickNews(['Entertainment'], 'Celebrity & Entertainment', '/src/assets/images/poster_entertainment_stage_1795784134266.jpg');

  // Cricket & Football
  if (sports.liveScores[0]) {
    const sc = sports.liveScores[0];
    items.push({
      id: `tr-cric-${sc.id}`,
      topic: 'Cricket',
      title: sc.title,
      explanation: `${sc.statusText} — verified fixture update from ESPNcricinfo scorecard feed.`,
      marketOrCountry: 'International Cricket',
      sourceName: sc.sourceName,
      url: sc.url,
      isExternal: true,
      publishedAt: sc.publishedAt,
      indicator: sc.isLive ? 'Trending' : 'Verified',
      image: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
    });
  } else if (sports.cricketNews[0]) {
    const cn = sports.cricketNews[0];
    items.push({
      id: `tr-cn-${cn.id}`,
      topic: 'Cricket',
      title: cn.title,
      explanation: cn.summary,
      marketOrCountry: cn.country ?? 'Cricket',
      sourceName: cn.sourceName,
      url: cn.url,
      isExternal: true,
      publishedAt: cn.publishedAt,
      indicator: 'Verified',
      image: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
    });
  }

  if (sports.footballNews[0]) {
    const fn = sports.footballNews[0];
    items.push({
      id: `tr-fb-${fn.id}`,
      topic: 'Football',
      title: fn.title,
      explanation: fn.summary,
      marketOrCountry: 'International Football',
      sourceName: fn.sourceName,
      url: fn.url,
      isExternal: true,
      publishedAt: fn.publishedAt,
      indicator: 'Updated',
      image: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
    });
  }

  // Verified Emergency / Natural Disaster
  if (emergencies.items[0]) {
    const em = emergencies.items[0];
    items.push({
      id: `tr-em-${em.id}`,
      topic: em.incidentType === 'Earthquake' || em.incidentType === 'Flood & Storm' ? 'Natural Disasters' : 'Major Incidents',
      title: em.title,
      explanation: em.summary,
      marketOrCountry: em.location,
      sourceName: em.sourceName,
      url: em.url,
      isExternal: true,
      publishedAt: em.publishedAt,
      indicator: 'Verified',
      image: '/src/assets/images/poster_emergency_radar_1795784136007.jpg',
    });
  }

  const payload: TrendingResponse = {
    items,
    lastUpdated: new Date().toISOString(),
    dataMode: items.length > 0 ? 'live' : 'unavailable',
  };

  setCached(cacheKey, payload, 5 * 60 * 1000);
  return payload;
}
