import type {
  FlightsResponse,
  GlobalEventItem,
  IntelligenceFeedCard,
  IntelligenceFeedResponse,
  KnowledgeCardItem,
  LiveFlightState,
  QuizQuestionItem,
  ShippingPortItem,
  TravelDestinationResponse,
  WorldCountryItem,
} from '../src/types/index.ts';
import {
  fetchCurrencyRates,
  fetchEmergencyIncidents,
  fetchJobsFeed,
  fetchMarketsData,
  fetchNewsFeed,
  fetchWeatherData,
} from './dataProviders.ts';

interface CacheItem<T> {
  value: T;
  expiresAt: number;
}
const memCache = new Map<string, CacheItem<unknown>>();

const MAX_CACHE_ITEMS = 400;

function getCached<T>(key: string): T | null {
  const hit = memCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    memCache.delete(key);
    return null;
  }
  return hit.value as T;
}

function setCached<T>(key: string, value: T, ttlMs: number) {
  const now = Date.now();
  if (memCache.size >= MAX_CACHE_ITEMS) {
    for (const [k, v] of memCache.entries()) {
      if (now > v.expiresAt) memCache.delete(k);
    }
    while (memCache.size >= MAX_CACHE_ITEMS) {
      const oldestKey = memCache.keys().next().value;
      if (oldestKey === undefined) break;
      memCache.delete(oldestKey);
    }
  }
  memCache.set(key, { value, expiresAt: now + ttlMs });
}

function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&eacute;/g, 'é')
    .replace(/&uuml;/g, 'ü')
    .replace(/&deg;/g, '°');
}

const COUNTRY_HIGHLIGHTS: Record<
  string,
  { overview: string; industries: string[]; educationHighlight: string; tourismHighlights: string[] }
> = {
  PK: {
    overview: 'South Asian economy straddling the Indus basin, linking Central Asia, China (CPEC), and the Arabian Sea.',
    industries: ['Textiles & Apparel', 'Agriculture & Basmati Rice', 'IT Services & Freelancing', 'Cement & Construction'],
    educationHighlight: 'Higher Education Commission (HEC) oversees 250+ universities alongside LUMS, NUST, FAST, and DigiSkills.',
    tourismHighlights: ['Hunza & Skardu Karakoram Peaks', 'Lahore Walled City & Badshahi Mosque', 'Mohenjo-daro & Taxila Heritage'],
  },
  GB: {
    overview: 'G7 financial, research, and maritime services hub centered in London with devolved nations across Britain.',
    industries: ['Financial Services & Insurance', 'Aerospace & Life Sciences', 'Creative Media', 'Clean Offshore Energy'],
    educationHighlight: 'Home to Oxford, Cambridge, Imperial, and Chevening global postgraduate scholarships.',
    tourismHighlights: ['London Museums & Westminster', 'Edinburgh Castle & Scottish Highlands', 'Stonehenge & Lake District'],
  },
  US: {
    overview: 'World’s largest nominal economy driven by technology, capital markets, energy production, and advanced manufacturing.',
    industries: ['Cloud Computing & AI', 'Finance & Venture Capital', 'Aerospace & Semiconductors', 'Healthcare & Energy'],
    educationHighlight: 'Houses leading research universities, NSF/Fulbright exchanges, and MIT/Stanford OpenCourseWare.',
    tourismHighlights: ['New York & Washington Museums', 'Grand Canyon & Yellowstone National Parks', 'San Francisco Golden Gate'],
  },
  AE: {
    overview: 'Middle Eastern aviation, logistics, tourism, and financial gateway linking East-West trade corridors.',
    industries: ['Aviation & Maritime Logistics', 'Energy & Sovereign Finance', 'Real Estate & Tourism', 'AI & Digital Economy'],
    educationHighlight: 'Hosts NYU Abu Dhabi, Khalifa University, and global university branch campuses.',
    tourismHighlights: ['Burj Khalifa & Dubai Creek', 'Sheikh Zayed Grand Mosque', 'Louvre Abu Dhabi & Hajar Mountains'],
  },
  SA: {
    overview: 'Largest Gulf economy executing Vision 2030 diversification into energy transition, logistics, and giga-projects.',
    industries: ['Crude Oil & Petrochemicals', 'Renewable Solar & Hydrogen', 'Mining & Logistics', 'Religious & Cultural Tourism'],
    educationHighlight: 'KAUST, King Saud University, and international scholarship tracks.',
    tourismHighlights: ['Makkah & Madinah', 'AlUla Ancient Hegra UNESCO Site', 'Diriyah & Red Sea Coast'],
  },
  IN: {
    overview: 'Fast-growing major South Asian economy leading in digital public infrastructure, IT exports, and pharmaceuticals.',
    industries: ['Software & Digital Services', 'Pharmaceuticals & Vaccines', 'Automotive & Manufacturing', 'Agriculture'],
    educationHighlight: 'IITs, IISc, and national SWAYAM open university learning initiatives.',
    tourismHighlights: ['Taj Mahal in Agra', 'Jaipur & Rajasthan Forts', 'Kerala Backwaters & Himalayas'],
  },
  CA: {
    overview: 'Resource-rich G7 nation known for clean hydroelectricity, critical minerals, AI research, and multicultural cities.',
    industries: ['Natural Resources & Hydro', 'Financial Banking', 'AI & Software Hubs (Toronto/Montreal)', 'Agriculture'],
    educationHighlight: 'University of Toronto, McGill, UBC, and open international study-work pathways.',
    tourismHighlights: ['Banff & Jasper Rockies', 'Niagara Falls', 'Old Quebec City'],
  },
  AU: {
    overview: 'Asia-Pacific commodity, LNG, and services powerhouse with high urban livability across coastal capitals.',
    industries: ['Iron Ore, LNG & Critical Minerals', 'Higher Education Exports', 'Agribusiness & Wool', 'Fintech'],
    educationHighlight: 'Group of Eight universities including Melbourne, Sydney, and ANU.',
    tourismHighlights: ['Sydney Harbour & Opera House', 'Great Barrier Reef', 'Uluru & Great Ocean Road'],
  },
  DE: {
    overview: 'Europe’s largest industrial economy anchored by precision engineering, automotive manufacturing, and Mittelstand exports.',
    industries: ['Automotive & Robotics', 'Industrial Machinery & Chemicals', 'Renewable Engineering', 'Software (SAP)'],
    educationHighlight: 'Tuition-free public universities and DAAD international engineering & research scholarships.',
    tourismHighlights: ['Berlin Brandenburg & Museum Island', 'Bavarian Alps & Neuschwanstein', 'Rhine Valley Castles'],
  },
};

export async function fetchWorldCountries(): Promise<{
  countries: WorldCountryItem[];
  sourceName: string;
  lastUpdated: string;
  dataMode: 'live' | 'unavailable';
}> {
  const cacheKey = 'world:countries_v1';
  const hit = getCached<{
    countries: WorldCountryItem[];
    sourceName: string;
    lastUpdated: string;
    dataMode: 'live' | 'unavailable';
  }>(cacheKey);
  if (hit) return hit;

  try {
    const [wcRes, popRes] = await Promise.all([
      fetch('https://cdn.jsdelivr.net/npm/world-countries@5.0.0/countries.json', {
        signal: AbortSignal.timeout(9000),
      }),
      fetch('https://countriesnow.space/api/v0.1/countries/population', {
        signal: AbortSignal.timeout(7000),
      }).catch(() => null),
    ]);

    if (!wcRes.ok) throw new Error(`Country catalog HTTP ${wcRes.status}`);
    const wcRaw = (await wcRes.json()) as Array<{
      name?: { common?: string; official?: string };
      cca2?: string;
      cca3?: string;
      capital?: string[];
      region?: string;
      subregion?: string;
      area?: number;
      currencies?: Record<string, { name?: string; symbol?: string }>;
      languages?: Record<string, string>;
      latlng?: [number, number];
      borders?: string[];
      flag?: string;
      unMember?: boolean;
      independent?: boolean;
    }>;

    const popMap = new Map<string, { value: number; year: number }>();
    if (popRes && popRes.ok) {
      const popJson = (await popRes.json()) as {
        data?: Array<{ iso3?: string; populationCounts?: Array<{ year: number; value: number }> }>;
      };
      for (const entry of popJson.data ?? []) {
        const last = entry.populationCounts?.[entry.populationCounts.length - 1];
        if (entry.iso3 && last && Number.isFinite(last.value)) {
          popMap.set(entry.iso3.toUpperCase(), { value: Math.round(last.value), year: last.year });
        }
      }
    }

    const countries: WorldCountryItem[] = wcRaw
      .filter((c) => c.cca2 && c.name?.common && (c.independent || c.unMember || c.cca2 === 'PS' || c.cca2 === 'TW'))
      .map((c) => {
        const code = (c.cca2 ?? '').toUpperCase();
        const iso3 = (c.cca3 ?? '').toUpperCase();
        const popInfo = popMap.get(iso3);
        const curList = Object.entries(c.currencies ?? {}).map(([curCode, meta]) => ({
          code: curCode,
          name: meta.name || curCode,
          symbol: meta.symbol || curCode,
        }));
        const langs = Object.values(c.languages ?? {});
        const lat = c.latlng?.[0] ?? 0;
        const lon = c.latlng?.[1] ?? 0;
        const approxUtcOffset = Math.round(lon / 15);
        const tzLabel = approxUtcOffset === 0 ? 'UTC+0' : approxUtcOffset > 0 ? `UTC+${approxUtcOffset}` : `UTC${approxUtcOffset}`;
        const extra = COUNTRY_HIGHLIGHTS[code];

        return {
          name: c.name?.common ?? code,
          officialName: c.name?.official ?? c.name?.common ?? code,
          cca2: code,
          cca3: iso3,
          capital: c.capital?.[0] || 'N/A',
          region: c.region || 'Global',
          subregion: c.subregion || c.region || 'Global',
          areaKm2: typeof c.area === 'number' && c.area > 0 ? Math.round(c.area) : 0,
          population: popInfo?.value ?? null,
          populationYear: popInfo?.year,
          currencies: curList,
          languages: langs.slice(0, 6),
          timezones: [tzLabel],
          latlng: [lat, lon] as [number, number],
          borders: c.borders ?? [],
          flagEmoji: c.flag ?? '',
          flagUrl: `https://flagcdn.com/w160/${code.toLowerCase()}.png`,
          unMember: Boolean(c.unMember),
          overview: extra?.overview,
          industries: extra?.industries,
          educationHighlight: extra?.educationHighlight,
          tourismHighlights: extra?.tourismHighlights,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    const payload = {
      countries,
      sourceName: 'World Countries Open Registry (ISO-3166) & CountriesNow Population Dataset',
      lastUpdated: new Date().toISOString(),
      dataMode: 'live' as const,
    };
    setCached(cacheKey, payload, 12 * 60 * 60 * 1000);
    return payload;
  } catch {
    return {
      countries: [],
      sourceName: 'World Countries Open Registry',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
    };
  }
}

export async function fetchCountryWikipediaSummary(countryName: string): Promise<string | null> {
  const clean = countryName.trim().slice(0, 80);
  if (!clean) return null;
  const cacheKey = `wiki:country:${clean.toLowerCase()}`;
  const hit = getCached<string>(cacheKey);
  if (hit) return hit;

  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean.replace(/\s+/g, '_'))}`,
      {
        headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { extract?: string };
    if (json.extract) {
      setCached(cacheKey, json.extract, 24 * 60 * 60 * 1000);
      return json.extract;
    }
    return null;
  } catch {
    return null;
  }
}

const VERIFIED_CURATED_EVENTS: GlobalEventItem[] = [
  {
    id: 'pk-kashmir-day',
    title: 'Kashmir Solidarity Day',
    date: '2026-02-05',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'Annual national observance across Pakistan.',
    sourceName: 'Cabinet Division, Govt. of Pakistan',
    sourceUrl: 'https://cabinet.gov.pk/',
  },
  {
    id: 'pk-pakistan-day',
    title: 'Pakistan Day (23rd March)',
    date: '2026-03-23',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'Commemorates the 1940 Lahore Resolution; national public holiday.',
    sourceName: 'Cabinet Division, Govt. of Pakistan',
    sourceUrl: 'https://cabinet.gov.pk/',
  },
  {
    id: 'un-earth-day',
    title: 'International Mother Earth Day',
    date: '2026-04-22',
    country: 'Worldwide',
    countryCode: 'UN',
    category: 'International Day',
    description: 'Annual United Nations global climate and environmental awareness day.',
    sourceName: 'United Nations Observances',
    sourceUrl: 'https://www.un.org/en/observances/earth-day',
  },
  {
    id: 'intl-labour-day',
    title: 'International Workers’ / Labour Day',
    date: '2026-05-01',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'Official public holiday honoring workers across Pakistan and internationally.',
    sourceName: 'ILO / Cabinet Division Pakistan',
    sourceUrl: 'https://www.ilo.org/',
  },
  {
    id: 'un-environment-day',
    title: 'World Environment Day',
    date: '2026-06-05',
    country: 'Worldwide',
    countryCode: 'UN',
    category: 'International Day',
    description: 'UN flagship global awareness campaign for environmental action and conservation.',
    sourceName: 'United Nations Environment Programme',
    sourceUrl: 'https://www.unep.org/',
  },
  {
    id: 'pk-independence-day',
    title: 'Pakistan Independence Day (14th August)',
    date: '2026-08-14',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'National celebration of Pakistan’s independence in 1947.',
    sourceName: 'Cabinet Division, Govt. of Pakistan',
    sourceUrl: 'https://cabinet.gov.pk/',
  },
  {
    id: 'pk-iqbal-day',
    title: 'Allama Iqbal Day',
    date: '2026-11-09',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'Commemorating the poet-philosopher Dr. Allama Muhammad Iqbal.',
    sourceName: 'Cabinet Division, Govt. of Pakistan',
    sourceUrl: 'https://cabinet.gov.pk/',
  },
  {
    id: 'un-climate-cop',
    title: 'UN Climate Change Conference (COP31 Window)',
    date: '2026-11-16',
    country: 'Worldwide',
    countryCode: 'UN',
    category: 'Tech & Science',
    description: 'Annual UNFCCC global climate policy summit bringing nations together on emissions and adaptation.',
    sourceName: 'UNFCCC Official Calendar',
    sourceUrl: 'https://unfccc.int/',
  },
  {
    id: 'un-human-rights-day',
    title: 'International Human Rights Day',
    date: '2026-12-10',
    country: 'Worldwide',
    countryCode: 'UN',
    category: 'International Day',
    description: 'Marks the adoption of the Universal Declaration of Human Rights by the UN General Assembly.',
    sourceName: 'United Nations',
    sourceUrl: 'https://www.un.org/en/observances/human-rights-day',
  },
  {
    id: 'pk-quaid-day',
    title: 'Quaid-e-Azam Day & Christmas',
    date: '2026-12-25',
    country: 'Pakistan',
    countryCode: 'PK',
    category: 'Public Holiday',
    description: 'Gazetted public holiday honoring founder Muhammad Ali Jinnah and Christmas.',
    sourceName: 'Cabinet Division, Govt. of Pakistan',
    sourceUrl: 'https://cabinet.gov.pk/',
  },
  {
    id: 'ae-national-day',
    title: 'UAE Union / Eid Al Etihad National Day',
    date: '2026-12-02',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    category: 'Public Holiday',
    description: 'Annual celebration of the unification of the seven emirates in 1971.',
    sourceName: 'UAE Official Portal',
    sourceUrl: 'https://u.ae/',
  },
  {
    id: 'sa-national-day',
    title: 'Saudi National Day (Al-Yaom Al-Watani)',
    date: '2026-09-23',
    country: 'Saudi Arabia',
    countryCode: 'SA',
    category: 'Public Holiday',
    description: 'Commemorating the unification of the Kingdom of Saudi Arabia.',
    sourceName: 'Saudi Unified National Platform',
    sourceUrl: 'https://www.my.gov.sa/',
  },
  {
    id: 'in-republic-day',
    title: 'Republic Day of India',
    date: '2026-01-26',
    country: 'India',
    countryCode: 'IN',
    category: 'Public Holiday',
    description: 'Commemorates the adoption of the Constitution of India.',
    sourceName: 'National Portal of India',
    sourceUrl: 'https://www.india.gov.in/',
  },
  {
    id: 'tech-ces',
    title: 'CES Consumer Technology & AI Exhibition',
    date: '2026-01-06',
    country: 'United States',
    countryCode: 'US',
    category: 'Tech & Science',
    description: 'Major global consumer hardware, robotics, automotive, and AI exhibition in Las Vegas.',
    sourceName: 'CTA / CES Official',
    sourceUrl: 'https://www.ces.tech/',
  },
  {
    id: 'tech-mwc',
    title: 'MWC Barcelona Mobile & Telecom Summit',
    date: '2026-03-02',
    country: 'Worldwide',
    countryCode: 'ES',
    category: 'Tech & Science',
    description: 'Flagship global wireless connectivity, smartphone, and telecom infrastructure congress.',
    sourceName: 'GSMA MWC Official',
    sourceUrl: 'https://www.mwcbarcelona.com/',
  },
];

const NAGER_SUPPORTED = new Set(['US', 'GB', 'CA', 'AU', 'DE', 'TR', 'JP', 'SG', 'FR']);

export async function fetchGlobalEvents(countryCode = 'ALL', year = new Date().getFullYear()): Promise<{
  events: GlobalEventItem[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: 'live' | 'reference';
}> {
  const cleanCode = countryCode.toUpperCase().replace(/[^A-Z]/g, '') || 'ALL';
  const targetCodes = cleanCode === 'ALL' ? ['US', 'GB', 'CA', 'AU', 'DE'] : NAGER_SUPPORTED.has(cleanCode) ? [cleanCode] : [];

  const nagerResults = await Promise.all(
    targetCodes.map(async (code) => {
      const ck = `nager:${year}:${code}`;
      const cached = getCached<GlobalEventItem[]>(ck);
      if (cached) return cached;
      try {
        const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`, {
          signal: AbortSignal.timeout(5500),
        });
        if (!res.ok) return [];
        const rows = (await res.json()) as Array<{
          date: string;
          localName?: string;
          name: string;
          countryCode: string;
          types?: string[];
        }>;
        const countryLabelMap: Record<string, string> = {
          US: 'United States',
          GB: 'United Kingdom',
          CA: 'Canada',
          AU: 'Australia',
          DE: 'Germany',
          TR: 'Turkey',
          JP: 'Japan',
          SG: 'Singapore',
          FR: 'France',
        };
        const mapped: GlobalEventItem[] = rows.map((r, i) => ({
          id: `nager-${code}-${r.date}-${i}`,
          title: r.name,
          date: r.date,
          country: countryLabelMap[code] ?? code,
          countryCode: code,
          category: 'Public Holiday',
          description: r.localName && r.localName !== r.name ? `Local observance: ${r.localName} (${r.types?.join(', ') || 'Public'}).` : `Official national/regional public holiday (${r.types?.join(', ') || 'Public'}).`,
          sourceName: 'Nager.Date Public Holiday Registry',
          sourceUrl: `https://date.nager.at/PublicHoliday/Country/${code}`,
        }));
        setCached(ck, mapped, 12 * 60 * 60 * 1000);
        return mapped;
      } catch {
        return [];
      }
    }),
  );

  const curatedMatches = VERIFIED_CURATED_EVENTS.filter(
    (ev) => cleanCode === 'ALL' || ev.countryCode === cleanCode || ev.countryCode === 'UN',
  );

  const combined = [...nagerResults.flat(), ...curatedMatches].sort((a, b) => a.date.localeCompare(b.date));
  const seen = new Set<string>();
  const deduped = combined.filter((item) => {
    const key = `${item.date}:${item.title.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    events: deduped,
    sourceSummary: 'Nager.Date Official Holiday API + UN Observances + Pakistan Cabinet Division Calendar',
    lastUpdated: new Date().toISOString(),
    dataMode: nagerResults.some((arr) => arr.length > 0) ? 'live' : 'reference',
  };
}

const CURATED_KNOWLEDGE_CARDS: KnowledgeCardItem[] = [
  {
    id: 'kn-ai-1',
    category: 'Artificial Intelligence',
    title: 'How Transformer Attention Scales Context',
    fact: 'Modern large language models process every token in parallel using self-attention weights rather than reading word-by-word sequentially.',
    explanation: 'Introduced in 2017, the Transformer architecture allows models to weigh relationships between distant words across documents, enabling translation, code synthesis, and search grounding.',
    sourceName: 'Foundational AI Architecture Reference',
  },
  {
    id: 'kn-space-1',
    category: 'Space',
    title: 'Sunlight Takes 8 Minutes 20 Seconds to Reach Earth',
    fact: 'Photons leaving the Sun’s photosphere travel roughly 149.6 million kilometers through space before reaching Earth.',
    explanation: 'Yet inside the Sun’s dense core, a photon undergoes countless absorptions and re-emissions over tens of thousands of years before reaching the surface.',
    sourceName: 'NASA Solar Physics Reference',
  },
  {
    id: 'kn-science-1',
    category: 'Science',
    title: 'Water Expands by ~9% When It Freezes',
    fact: 'Unlike almost every other liquid, water becomes less dense as solid ice, which is why ice floats on lakes and oceans.',
    explanation: 'Hydrogen bonds lock water molecules into an open hexagonal crystal lattice at 0°C, insulating aquatic ecosystems beneath winter ice sheets.',
    sourceName: 'Physical Chemistry Principles',
  },
  {
    id: 'kn-geo-1',
    category: 'Geography',
    title: 'Karakoram Highway — Highest Paved International Crossing',
    fact: 'Linking Pakistan and China via the Khunjerab Pass at ~4,693 meters, it traverses three colliding mountain ranges.',
    explanation: 'The Himalayas, Karakoram, and Hindu Kush meet in northern Pakistan, home to K2 (8,611 m) and some of the longest non-polar glaciers on Earth.',
    sourceName: 'World Physical Geography Atlas',
  },
  {
    id: 'kn-tech-1',
    category: 'Technology',
    title: 'Subsea Fiber Cables Carry Over 98% of Intercontinental Internet',
    fact: 'Beneath the oceans lie hundreds of hair-thin optical fiber bundles transmitting global financial, search, and cloud traffic at ~200,000 km/s.',
    explanation: 'Satellites handle specialized remote and broadcast links, while high-capacity submarine cables carry the vast majority of low-latency global bandwidth.',
    sourceName: 'International Telecom Cable Registry',
  },
  {
    id: 'kn-nature-1',
    category: 'Nature',
    title: 'Mangrove Forests Sequester Carbon Up to 4× Faster Than Land Forests',
    fact: 'Coastal mangrove ecosystems—including Pakistan’s Indus Delta—trap carbon deep inside anaerobic tidal mud for centuries.',
    explanation: 'They also absorb storm-surge wave energy and act as nurseries for commercial coastal fisheries.',
    sourceName: 'UNEP Blue Carbon Assessment',
  },
  {
    id: 'kn-env-1',
    category: 'Environment',
    title: 'Stratospheric Ozone Recovery Is Measurably On Track',
    fact: 'Following the 1987 Montreal Protocol banning CFC refrigerants, stratospheric ozone concentrations are projected to recover to 1980 baselines by mid-century.',
    explanation: 'It remains one of the clearest documented proofs of coordinated international environmental policy working at planetary scale.',
    sourceName: 'WMO / UNEP Ozone Assessment',
  },
  {
    id: 'kn-animals-1',
    category: 'Animals',
    title: 'Indus River Blind Dolphin Navigates by Echolocation',
    fact: 'Endemic to Pakistan’s Indus River system, this freshwater mammal evolved near-complete blindness in silt-rich water and hunts via biological sonar.',
    explanation: 'Conservation surveys by WWF-Pakistan and provincial wildlife departments track population corridors between barrages.',
    sourceName: 'IUCN Red List Species Fact Sheet',
  },
  {
    id: 'kn-body-1',
    category: 'Human Body',
    title: 'Human Red Blood Cells Complete a Full Circulation Loop in ~60 Seconds',
    fact: 'The average adult heart pumps roughly 7,000+ liters of blood daily through nearly 100,000 kilometers of arteries, veins, and capillaries.',
    explanation: 'Each red blood cell lacks a nucleus, maximizing internal space for oxygen-binding hemoglobin.',
    sourceName: 'Human Anatomy & Physiology Reference',
  },
  {
    id: 'kn-inv-1',
    category: 'Inventions',
    title: 'CMOS Image Sensors Transformed Every Modern Camera',
    fact: 'NASA JPL miniaturization research in the 1990s pioneered active-pixel CMOS sensors, replacing bulky camcorders with smartphone imaging.',
    explanation: 'Lower power draw and on-chip digital readout enabled computational photography across phones, medical endoscopes, and rovers.',
    sourceName: 'NASA Spinoff Archive',
  },
  {
    id: 'kn-hist-1',
    category: 'History',
    title: 'Mohenjo-daro Urban Grid & Covered Drainage (c. 2500 BCE)',
    fact: 'Indus Valley Civilization cities engineered standardized baked-brick streets, private wells, and municipal brick drains more than 4,500 years ago.',
    explanation: 'Located in Sindh, Pakistan, the UNESCO World Heritage site remains a landmark of ancient civic planning.',
    sourceName: 'UNESCO World Heritage Center',
  },
  {
    id: 'kn-world-1',
    category: 'World Facts',
    title: 'UTC Time Zones Span From UTC−12 to UTC+14',
    fact: 'Because countries align political boundaries with trade partners, the globe spans 26+ distinct standard time offsets—including half-hour zones like India (+5:30) and Iran (+3:30).',
    explanation: 'Kiribati’s Line Islands sit at UTC+14, celebrating each new calendar day first.',
    sourceName: 'IANA Time Zone Database',
  },
  {
    id: 'kn-gk-1',
    category: 'General Knowledge',
    title: 'Why Gold Is Measured in Troy Ounces (31.1035 g)',
    fact: 'Precious metals use the historic troy system where 1 troy ounce equals 31.1035 grams—about 9.7% heavier than a standard kitchen ounce (28.3495 g).',
    explanation: 'In South Asia, bullion trades in Tola (11.6638 grams), equal to exactly three-eighths of a troy ounce.',
    sourceName: 'LBMA Bullion Standards',
  },
];

export async function fetchKnowledgeHub(): Promise<{
  knowledgeOfTheDay: KnowledgeCardItem;
  cards: KnowledgeCardItem[];
  onThisDay: KnowledgeCardItem[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: 'live' | 'reference';
}> {
  const cacheKey = 'knowledge:hub_v1';
  const hit = getCached<{
    knowledgeOfTheDay: KnowledgeCardItem;
    cards: KnowledgeCardItem[];
    onThisDay: KnowledgeCardItem[];
    sourceSummary: string;
    lastUpdated: string;
    dataMode: 'live' | 'reference';
  }>(cacheKey);
  if (hit) return hit;

  const now = new Date();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');

  const onThisDay: KnowledgeCardItem[] = [];
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`, {
      headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(6500),
    });
    if (res.ok) {
      const json = (await res.json()) as {
        events?: Array<{
          year?: number;
          text?: string;
          pages?: Array<{ title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } }>;
        }>;
      };
      for (const [i, ev] of (json.events ?? []).slice(0, 8).entries()) {
        if (!ev.text) continue;
        const page = ev.pages?.[0];
        onThisDay.push({
          id: `otd-${mm}-${dd}-${i}`,
          category: 'History',
          title: page?.title ? `${ev.year}: ${page.title.replace(/_/g, ' ')}` : `On This Day (${ev.year})`,
          fact: ev.text,
          explanation: page?.extract?.slice(0, 220) || 'Verified historical event recorded for today’s calendar date.',
          sourceName: 'Wikipedia On This Day API',
          sourceUrl: sanitizeHttpUrl(page?.content_urls?.desktop?.page),
          yearLabel: ev.year ? String(ev.year) : undefined,
        });
      }
    }
  } catch {
    // Fallback gracefully to curated cards
  }

  const dayIndex = (now.getUTCDate() + now.getUTCMonth()) % CURATED_KNOWLEDGE_CARDS.length;
  const knowledgeOfTheDay = CURATED_KNOWLEDGE_CARDS[dayIndex];

  const payload = {
    knowledgeOfTheDay,
    cards: CURATED_KNOWLEDGE_CARDS,
    onThisDay,
    sourceSummary: 'Wikipedia On-This-Day Live Feed + Verified Science, Geography & History Compendium',
    lastUpdated: new Date().toISOString(),
    dataMode: onThisDay.length > 0 ? ('live' as const) : ('reference' as const),
  };
  setCached(cacheKey, payload, 6 * 60 * 60 * 1000);
  return payload;
}

const FALLBACK_QUIZ: QuizQuestionItem[] = [
  {
    id: 'q-pk-1',
    category: 'Geography',
    difficulty: 'easy',
    question: 'Which river forms the primary agricultural backbone of Pakistan’s Indus Basin?',
    options: ['Indus River', 'Tigris River', 'Mekong River', 'Volga River'],
    correctIndex: 0,
    explanation: 'The Indus River flows over 3,180 km from the Tibetan Plateau through Gilgit-Baltistan, Punjab, and Sindh into the Arabian Sea.',
    sourceName: 'World Geography Reference',
  },
  {
    id: 'q-sci-1',
    category: 'Science',
    difficulty: 'medium',
    question: 'Approximately how many grams are in 1 troy ounce of gold?',
    options: ['28.35 grams', '31.10 grams', '11.66 grams', '35.00 grams'],
    correctIndex: 1,
    explanation: 'International gold and silver markets quote prices per troy ounce (31.1035 grams), whereas 1 Pakistani Tola equals 11.6638 grams.',
    sourceName: 'LBMA Standards',
  },
  {
    id: 'q-ai-1',
    category: 'Artificial Intelligence',
    difficulty: 'medium',
    question: 'What core mechanism introduced in the 2017 Transformer paper enables modern LLMs to relate distant words?',
    options: ['Self-Attention', 'K-Means Clustering', 'Bubble Sort', 'Fixed Window Pooling'],
    correctIndex: 0,
    explanation: 'Self-attention computes dynamic relevance scores across all tokens simultaneously without sequential bottlenecks.',
    sourceName: 'Computer Science Literature',
  },
  {
    id: 'q-space-1',
    category: 'Space',
    difficulty: 'easy',
    question: 'Which planet in our solar system has the highest surface atmospheric pressure and hottest average temperature?',
    options: ['Mercury', 'Mars', 'Venus', 'Jupiter'],
    correctIndex: 2,
    explanation: 'Venus has a thick carbon-dioxide atmosphere creating a runaway greenhouse effect above 460°C.',
    sourceName: 'NASA Planetary Fact Sheet',
  },
  {
    id: 'q-hist-1',
    category: 'History',
    difficulty: 'medium',
    question: 'In which province of Pakistan is the Bronze Age city of Mohenjo-daro located?',
    options: ['Sindh', 'Punjab', 'Balochistan', 'Khyber Pakhtunkhwa'],
    correctIndex: 0,
    explanation: 'Mohenjo-daro lies near Larkana in Sindh along the west bank of the Indus River.',
    sourceName: 'UNESCO World Heritage',
  },
];

export async function fetchQuizQuestions(category = 'All', difficulty = 'medium'): Promise<{
  questions: QuizQuestionItem[];
  sourceName: string;
  dataMode: 'live' | 'reference';
}> {
  const catMap: Record<string, number | undefined> = {
    All: undefined,
    Science: 17,
    Technology: 18,
    'Artificial Intelligence': 18,
    Space: 17,
    Geography: 22,
    History: 23,
    Animals: 27,
    Nature: 17,
    'General Knowledge': 9,
  };
  const opentdbCat = catMap[category];
  const diff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

  try {
    const url = new URL('https://opentdb.com/api.php');
    url.searchParams.set('amount', '6');
    url.searchParams.set('type', 'multiple');
    url.searchParams.set('difficulty', diff);
    if (opentdbCat) url.searchParams.set('category', String(opentdbCat));

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const json = (await res.json()) as {
        response_code?: number;
        results?: Array<{
          category: string;
          difficulty: 'easy' | 'medium' | 'hard';
          question: string;
          correct_answer: string;
          incorrect_answers: string[];
        }>;
      };
      if (json.response_code === 0 && (json.results?.length ?? 0) > 0) {
        const questions: QuizQuestionItem[] = (json.results ?? []).map((q, idx) => {
          const correct = decodeHtmlEntities(q.correct_answer);
          const allOpts = [...q.incorrect_answers.map(decodeHtmlEntities), correct].sort(() => Math.random() - 0.5);
          return {
            id: `otdb-${Date.now()}-${idx}`,
            category: decodeHtmlEntities(q.category),
            difficulty: q.difficulty,
            question: decodeHtmlEntities(q.question),
            options: allOpts,
            correctIndex: allOpts.indexOf(correct),
            explanation: `Verified trivia answer: "${correct}".`,
            sourceName: 'Open Trivia Database (OpenTDB Live API)',
          };
        });
        return { questions, sourceName: 'Open Trivia Database (OpenTDB)', dataMode: 'live' };
      }
    }
  } catch {
    // Fallback cleanly below
  }

  return {
    questions: FALLBACK_QUIZ,
    sourceName: 'Daily Life Helper Verified Quiz Compendium',
    dataMode: 'reference',
  };
}

const FLIGHT_REGIONS: Record<string, { label: string; lat: number; lon: number; dist: number }> = {
  Pakistan: { label: 'Pakistan Airspace (Lahore / Islamabad / Central)', lat: 31.5, lon: 73.1, dist: 250 },
  'UAE & Gulf': { label: 'Dubai / Abu Dhabi / Gulf Corridor', lat: 25.2, lon: 55.3, dist: 220 },
  'United Kingdom': { label: 'London / UK Airspace', lat: 51.5, lon: -0.2, dist: 200 },
  'United States': { label: 'New York / US East Corridor', lat: 40.7, lon: -74.0, dist: 200 },
  Germany: { label: 'Frankfurt / Central Europe', lat: 50.1, lon: 8.7, dist: 200 },
};

export async function fetchFlightsFeed(region = 'Pakistan', query = ''): Promise<FlightsResponse> {
  const cleanQuery = query.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const regCfg = FLIGHT_REGIONS[region] ?? FLIGHT_REGIONS.Pakistan;
  const aviationKey = process.env.AVIATIONSTACK_API_KEY?.trim();

  let scheduledInfo: FlightsResponse['scheduledInfo'] = null;
  if (aviationKey && cleanQuery.length >= 3) {
    try {
      const avRes = await fetch(
        `https://api.aviationstack.com/v1/flights?access_key=${encodeURIComponent(aviationKey)}&flight_iata=${encodeURIComponent(cleanQuery)}`,
        { signal: AbortSignal.timeout(6000) },
      );
      if (avRes.ok) {
        const avJson = (await avRes.json()) as {
          data?: Array<{
            flight_status?: string;
            airline?: { name?: string };
            flight?: { iata?: string };
            departure?: { airport?: string; scheduled?: string; delay?: number | null };
            arrival?: { airport?: string; scheduled?: string };
          }>;
        };
        const f = avJson.data?.[0];
        if (f) {
          scheduledInfo = {
            flightIata: f.flight?.iata || cleanQuery,
            airline: f.airline?.name || 'Unknown Airline',
            status: f.flight_status || 'unknown',
            departureAirport: f.departure?.airport || 'Unavailable',
            arrivalAirport: f.arrival?.airport || 'Unavailable',
            scheduledDeparture: f.departure?.scheduled,
            scheduledArrival: f.arrival?.scheduled,
            delayMinutes: f.departure?.delay ?? null,
          };
        }
      }
    } catch {
      // Non-fatal
    }
  }

  const cacheKey = `flights:${cleanQuery || region}`;
  const cached = getCached<FlightsResponse>(cacheKey);
  if (cached && !scheduledInfo) return cached;

  try {
    const url =
      cleanQuery.length >= 3
        ? `https://api.adsb.lol/v2/callsign/${encodeURIComponent(cleanQuery)}`
        : `https://api.adsb.lol/v2/lat/${regCfg.lat}/lon/${regCfg.lon}/dist/${regCfg.dist}`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) throw new Error(`ADS-B HTTP ${res.status}`);
    const json = (await res.json()) as {
      ac?: Array<{
        hex?: string;
        flight?: string;
        r?: string;
        t?: string;
        alt_baro?: number | string;
        gs?: number;
        track?: number;
        lat?: number;
        lon?: number;
        squawk?: string;
      }>;
    };

    const aircraft: LiveFlightState[] = (json.ac ?? []).slice(0, 24).map((a) => ({
      hex: a.hex || 'unknown',
      callsign: (a.flight || a.r || a.hex || 'N/A').trim(),
      registration: a.r,
      aircraftType: a.t,
      altitudeFt: typeof a.alt_baro === 'number' ? a.alt_baro : null,
      groundSpeedKts: typeof a.gs === 'number' ? Math.round(a.gs) : null,
      headingDeg: typeof a.track === 'number' ? Math.round(a.track) : null,
      lat: typeof a.lat === 'number' ? Number(a.lat.toFixed(3)) : null,
      lon: typeof a.lon === 'number' ? Number(a.lon.toFixed(3)) : null,
      squawk: a.squawk,
      regionLabel: cleanQuery ? `Callsign Match: ${cleanQuery}` : regCfg.label,
    }));

    const payload: FlightsResponse = {
      region,
      query: cleanQuery || undefined,
      aircraft,
      sourceName: aviationKey
        ? 'adsb.lol Live ADS-B Radar + AviationStack Schedule API'
        : 'adsb.lol Live Community ADS-B Radar Network',
      aviationStackConfigured: Boolean(aviationKey),
      scheduledInfo,
      notice: aviationKey
        ? 'Showing live ADS-B transponder positions and AviationStack airline schedule data.'
        : 'Live airborne ADS-B positions (callsign, altitude, speed, coordinates) are active via adsb.lol. Full airport departure/arrival gates and delay schedules require AVIATIONSTACK_API_KEY in environment secrets.',
      lastUpdated: new Date().toISOString(),
      dataMode: aircraft.length > 0 ? 'live' : 'unavailable',
    };
    setCached(cacheKey, payload, 45 * 1000);
    return payload;
  } catch {
    return {
      region,
      query: cleanQuery || undefined,
      aircraft: [],
      sourceName: 'adsb.lol Live ADS-B Radar',
      aviationStackConfigured: Boolean(aviationKey),
      scheduledInfo,
      notice:
        'Live ADS-B radar feed is temporarily unreachable. Configure AVIATIONSTACK_API_KEY in server secrets for scheduled airline flight-number lookups.',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
    };
  }
}

export async function fetchShippingIntelligence() {
  const [bizNews, worldNews, energyNews] = await Promise.all([
    fetchNewsFeed('Business'),
    fetchNewsFeed('World'),
    fetchNewsFeed('Energy'),
  ]);
  const combined = [...bizNews.items, ...worldNews.items, ...energyNews.items];
  const seen = new Set<string>();
  const maritimeNews = combined.filter((n) => {
    const key = (n.url || n.title).toLowerCase();
    if (seen.has(key)) return false;
    const matches = /\b(ship|shipping|port|ports|cargo|vessel|container|red sea|suez|panama|strait|hormuz|maritime|freight|logistics|supply chain|sea route|tanker|gwadar|karachi port|export|import)\b/i.test(
      `${n.title} ${n.summary}`,
    );
    if (!matches) return false;
    seen.add(key);
    return true;
  });

  const majorPorts: ShippingPortItem[] = [
    { name: 'Karachi Port (KPT)', country: 'Pakistan', code: 'PKKHI', role: 'Primary commercial container & bulk gateway of Pakistan', url: 'https://kpt.gov.pk/', lat: 24.841, lon: 66.988 },
    { name: 'Port Qasim', country: 'Pakistan', code: 'PKBQM', role: 'Deep-water industrial, LNG terminal, and bulk cargo port', url: 'https://www.pqa.gov.pk/', lat: 24.773, lon: 67.334 },
    { name: 'Gwadar Port', country: 'Pakistan', code: 'PKGWD', role: 'Deep-sea Arabian Sea corridor port', url: 'https://gwadarport.gov.pk/', lat: 25.121, lon: 62.345 },
    { name: 'Jebel Ali Port (DP World)', country: 'United Arab Emirates', code: 'AEJEA', role: 'Largest transshipment container hub in the Middle East', url: 'https://www.dpworld.com/uae', lat: 25.008, lon: 55.061 },
    { name: 'Port of Singapore (PSA)', country: 'Singapore', code: 'SGSIN', role: 'World’s busiest container transshipment maritime hub', url: 'https://www.mpa.gov.sg/', lat: 1.264, lon: 103.822 },
    { name: 'Port of Rotterdam', country: 'Netherlands / EU', code: 'NLRTM', role: 'Europe’s largest deep-water energy and container gateway', url: 'https://www.portofrotterdam.com/', lat: 51.908, lon: 4.462 },
    { name: 'Port of Shanghai', country: 'China', code: 'CNSHA', role: 'World’s highest-volume container throughput port', url: 'https://www.portshanghai.com.cn/', lat: 31.366, lon: 121.615 },
    { name: 'Port of Los Angeles', country: 'United States', code: 'USLAX', role: 'Primary US Pacific container trade gateway', url: 'https://www.portoflosangeles.org/', lat: 33.742, lon: -118.27 },
  ];

  return {
    aisConfigured: Boolean(process.env.AISSTREAM_API_KEY?.trim() || process.env.MARINETRAFFIC_API_KEY?.trim()),
    maritimeNews: maritimeNews.slice(0, 8),
    majorPorts,
    carrierPortals: [
      { name: 'Maersk Container Tracking', url: 'https://www.maersk.com/tracking' },
      { name: 'MSC Bill of Lading & Container Track', url: 'https://www.msc.com/en/track-a-shipment' },
      { name: 'CMA CGM Shipment Tracking', url: 'https://www.cma-cgm.com/ebusiness/tracking' },
      { name: 'Hapag-Lloyd Cargo Tracking', url: 'https://www.hapag-lloyd.com/en/online-business/track/track-by-container-solution.html' },
      { name: 'COSCO Shipping Cargo Track', url: 'https://elines.coscoshipping.com/ebusiness/cargoTracking' },
    ],
    lastUpdated: new Date().toISOString(),
  };
}

export async function fetchTravelDestinationInfo(rawQuery: string): Promise<TravelDestinationResponse> {
  const query = rawQuery.trim().replace(/\s+/g, ' ').slice(0, 80) || 'Dubai';
  const cacheKey = `travel:dest_v1:${query.toLowerCase()}`;
  const cached = getCached<TravelDestinationResponse>(cacheKey);
  if (cached) return cached;

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(6500) });
    if (!geoRes.ok) throw new Error(`Geocoding HTTP ${geoRes.status}`);
    const geoJson = (await geoRes.json()) as {
      results?: Array<{
        name: string;
        country?: string;
        country_code?: string;
        admin1?: string;
        latitude: number;
        longitude: number;
        timezone?: string;
        population?: number;
      }>;
    };

    const place = geoJson.results?.[0];
    if (!place) {
      return {
        query,
        destination: null,
        summary: null,
        guideSourceName: 'Wikivoyage / Open-Meteo Geocoding',
        guideUrl: `https://en.wikivoyage.org/wiki/${encodeURIComponent(query.replace(/\s+/g, '_'))}`,
        currency: null,
        weather: null,
        iataVisaUrl: 'https://www.iatatravelcentre.com/',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: `No verified destination coordinates found for "${query}". Try searching a city or hub such as Dubai, London, Istanbul, or Skardu.`,
      };
    }

    const citySlug = place.name.replace(/\s+/g, '_');
    const [weatherData, countriesData, fxData, wvRes] = await Promise.all([
      fetchWeatherData({
        city: place.name,
        country: place.country || '',
        lat: place.latitude,
        lon: place.longitude,
      }),
      fetchWorldCountries(),
      fetchCurrencyRates('USD'),
      fetch(`https://en.wikivoyage.org/api/rest_v1/page/summary/${encodeURIComponent(citySlug)}`, {
        headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
        signal: AbortSignal.timeout(5500),
      }).catch(() => null),
    ]);

    let summary: string | null = null;
    let thumbnailUrl: string | undefined;
    let guideSourceName = 'Wikivoyage Travel Guide';
    let guideUrl = `https://en.wikivoyage.org/wiki/${encodeURIComponent(citySlug)}`;

    if (wvRes && wvRes.ok) {
      const wvJson = (await wvRes.json()) as {
        extract?: string;
        thumbnail?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      };
      if (wvJson.extract) {
        summary = wvJson.extract;
        thumbnailUrl = sanitizeHttpUrl(wvJson.thumbnail?.source);
        guideUrl = sanitizeHttpUrl(wvJson.content_urls?.desktop?.page) || guideUrl;
      }
    }

    if (!summary) {
      const wpRes = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(citySlug)}`,
        {
          headers: { 'User-Agent': 'DailyLifeHelper/1.0' },
          signal: AbortSignal.timeout(5000),
        },
      ).catch(() => null);
      if (wpRes && wpRes.ok) {
        const wpJson = (await wpRes.json()) as {
          extract?: string;
          thumbnail?: { source?: string };
          content_urls?: { desktop?: { page?: string } };
        };
        if (wpJson.extract) {
          summary = wpJson.extract;
          thumbnailUrl = sanitizeHttpUrl(wpJson.thumbnail?.source);
          guideSourceName = 'Wikipedia Destination Overview';
          guideUrl = sanitizeHttpUrl(wpJson.content_urls?.desktop?.page) || guideUrl;
        }
      }
    }

    const countryCode = (place.country_code || '').toUpperCase();
    const matchedCountry = countriesData.countries.find((c) => c.cca2 === countryCode);
    const curMeta = matchedCountry?.currencies[0];
    const perUsd = curMeta && fxData.rates[curMeta.code] ? Number(fxData.rates[curMeta.code].toFixed(3)) : null;
    const pkrPerUsd = fxData.rates['PKR'] ?? null;
    const pkrPerUnit =
      perUsd && pkrPerUsd ? Number((pkrPerUsd / perUsd).toFixed(2)) : null;

    const payload: TravelDestinationResponse = {
      query,
      destination: {
        name: place.name,
        region: place.admin1,
        country: place.country || matchedCountry?.name || 'International',
        countryCode,
        lat: Number(place.latitude.toFixed(4)),
        lon: Number(place.longitude.toFixed(4)),
        timezone: place.timezone || 'UTC',
        population: place.population,
      },
      summary,
      guideSourceName,
      guideUrl,
      thumbnailUrl,
      currency: curMeta
        ? {
            code: curMeta.code,
            name: curMeta.name,
            perUsd,
            pkrPerUnit,
          }
        : null,
      weather: weatherData.current
        ? {
            temperature: weatherData.current.temperature,
            condition: weatherData.current.condition,
            humidity: weatherData.current.humidity,
            windSpeed: weatherData.current.windSpeed,
            daily: weatherData.daily.slice(0, 4).map((d) => ({
              date: d.date,
              tempMin: d.tempMin,
              tempMax: d.tempMax,
              condition: d.condition,
            })),
          }
        : null,
      iataVisaUrl: 'https://www.iatatravelcentre.com/',
      lastUpdated: new Date().toISOString(),
      dataMode: 'live',
    };

    setCached(cacheKey, payload, 20 * 60 * 1000);
    return payload;
  } catch {
    return {
      query,
      destination: null,
      summary: null,
      guideSourceName: 'Wikivoyage / Open-Meteo Geocoding',
      guideUrl: 'https://en.wikivoyage.org/',
      currency: null,
      weather: null,
      iataVisaUrl: 'https://www.iatatravelcentre.com/',
      lastUpdated: new Date().toISOString(),
      dataMode: 'unavailable',
      error: 'Travel destination providers are temporarily unreachable.',
    };
  }
}

export async function fetchPersonalizedIntelligenceFeed(
  country = 'Pakistan',
  city = 'Faisalabad',
): Promise<IntelligenceFeedResponse> {
  const cleanCountry = country.trim() || 'Pakistan';
  const cleanCity = city.trim() || 'Faisalabad';
  const cacheKey = `feed:${cleanCountry.toLowerCase()}:${cleanCity.toLowerCase()}`;
  const cached = getCached<IntelligenceFeedResponse>(cacheKey);
  if (cached) return cached;

  const [weather, markets, fx, news, emergencies, jobs, knowledge] = await Promise.all([
    fetchWeatherData({ city: cleanCity, country: cleanCountry }),
    fetchMarketsData(),
    fetchCurrencyRates('USD'),
    fetchNewsFeed('All'),
    fetchEmergencyIncidents(),
    fetchJobsFeed(),
    fetchKnowledgeHub(),
  ]);

  const items: IntelligenceFeedCard[] = [];

  // 1. Selected City Weather
  if (weather.current) {
    items.push({
      id: 'feed-weather',
      section: 'Weather Overview',
      title: `${weather.city.name}, ${weather.city.country}: ${Math.round(weather.current.temperature)}°C (${weather.current.condition})`,
      summary: `Humidity ${weather.current.humidity}% · Wind ${weather.current.windSpeed} km/h · High/Low ${weather.daily[0] ? `${Math.round(weather.daily[0].tempMax)}° / ${Math.round(weather.daily[0].tempMin)}°C` : 'See forecast'}.`,
      metric: `${Math.round(weather.current.temperature)}°C`,
      country: weather.city.country,
      sourceName: weather.sourceName,
      timestamp: weather.lastUpdated,
      url: '/weather',
      isExternal: false,
    });
  }

  // 2. Country-Targeted News (up to 3 unique headlines)
  const localNews = news.items
    .filter(
      (n) =>
        n.country?.toLowerCase() === cleanCountry.toLowerCase() ||
        n.title.toLowerCase().includes(cleanCountry.toLowerCase()),
    )
    .slice(0, 2);

  for (const n of localNews) {
    items.push({
      id: `feed-loc-${n.id}`,
      section: `${cleanCountry} News`,
      title: n.title,
      summary: n.summary,
      country: n.country || cleanCountry,
      sourceName: n.sourceName,
      timestamp: n.publishedAt,
      url: n.url,
      isExternal: true,
    });
  }

  // 3. Bullion / Local Currency / Fuel Personalized
  const gold = markets.quotes.find((q) => q.symbol === 'GC=F');
  if (cleanCountry === 'Pakistan' && markets.pakistanBullion) {
    items.push({
      id: 'feed-gold-pk',
      section: 'Gold Price (Pakistan)',
      title: `24K Gold Derived: PKR ${markets.pakistanBullion.perTola24k.toLocaleString('en-US')} per Tola`,
      summary: `22K Tola: PKR ${markets.pakistanBullion.perTola22k.toLocaleString('en-US')} · International XAU/USD: $${gold?.price ?? 'N/A'}/oz.`,
      metric: `PKR ${markets.pakistanBullion.perTola24k.toLocaleString('en-US')}`,
      country: 'Pakistan',
      sourceName: 'COMEX + ExchangeRate-API',
      timestamp: markets.pakistanBullion.lastUpdated,
      url: '/markets/gold',
      isExternal: false,
    });
  } else if (gold?.price) {
    items.push({
      id: 'feed-gold-global',
      section: 'Gold Market',
      title: `International Gold (XAU): $${gold.price.toLocaleString('en-US')} / troy oz`,
      summary: `Daily move: ${(gold.changePercent ?? 0) >= 0 ? '+' : ''}${gold.changePercent ?? 0}% against previous close $${gold.previousClose ?? 'N/A'}.`,
      metric: `$${gold.price}`,
      country: 'Global',
      sourceName: gold.sourceName,
      timestamp: gold.lastUpdated,
      url: '/markets/gold',
      isExternal: false,
    });
  }

  // 4. Local Currency Exchange Rate
  const curMap: Record<string, string> = {
    Pakistan: 'PKR',
    'United Kingdom': 'GBP',
    'United Arab Emirates': 'AED',
    'Saudi Arabia': 'SAR',
    India: 'INR',
    Canada: 'CAD',
    Australia: 'AUD',
    Germany: 'EUR',
  };
  const targetCur = curMap[cleanCountry] || 'EUR';
  if (fx.rates[targetCur]) {
    items.push({
      id: `feed-fx-${targetCur}`,
      section: 'Currency Exchange',
      title: `1 USD = ${fx.rates[targetCur].toFixed(2)} ${targetCur}`,
      summary: `Live interbank mid-market reference rate alongside EUR ${fx.rates['EUR']?.toFixed(3) ?? 'N/A'} and GBP ${fx.rates['GBP']?.toFixed(3) ?? 'N/A'}.`,
      metric: `${fx.rates[targetCur].toFixed(2)} ${targetCur}`,
      country: cleanCountry,
      sourceName: fx.sourceName,
      timestamp: fx.lastUpdated,
      url: '/markets/forex',
      isExternal: false,
    });
  }

  // 5. Fuel Update (Pakistan PSO or International Brent)
  const petrol = markets.fuelPakistan?.find((f) => f.id === 'pk-petrol');
  const brent = markets.quotes.find((q) => q.symbol === 'BZ=F');
  if (cleanCountry === 'Pakistan' && petrol?.price) {
    items.push({
      id: 'feed-fuel-pk',
      section: 'Fuel Price Update',
      title: `Pakistan Petrol (Euro 5): PKR ${petrol.price} / Litre`,
      summary: `Official Pakistan State Oil (PSO) pump reference effective ${petrol.effectiveDate}. Check diesel, kerosene, and LPG rates inside Fuel Explorer.`,
      metric: `PKR ${petrol.price}/L`,
      country: 'Pakistan',
      sourceName: petrol.sourceName,
      timestamp: markets.lastUpdated,
      url: '/fuel-prices',
      isExternal: false,
    });
  } else if (brent?.price) {
    items.push({
      id: 'feed-oil-global',
      section: 'Global Oil Market',
      title: `Brent Crude Benchmark: $${brent.price.toFixed(2)} / barrel`,
      summary: `Daily move: ${(brent.changePercent ?? 0) >= 0 ? '+' : ''}${brent.changePercent ?? 0}% across ICE Europe crude benchmarks.`,
      metric: `$${brent.price.toFixed(2)}`,
      country: 'Global',
      sourceName: brent.sourceName,
      timestamp: brent.lastUpdated,
      url: '/markets/crude-oil',
      isExternal: false,
    });
  }

  // 6. Top International News + Tech/AI
  const intlHeadline = news.items.find((n) => (n.category === 'World' || n.category === 'International Politics') && !localNews.some((l) => l.id === n.id));
  if (intlHeadline) {
    items.push({
      id: `feed-world-${intlHeadline.id}`,
      section: 'International News',
      title: intlHeadline.title,
      summary: intlHeadline.summary,
      country: intlHeadline.country || 'International',
      sourceName: intlHeadline.sourceName,
      timestamp: intlHeadline.publishedAt,
      url: intlHeadline.url,
      isExternal: true,
    });
  }

  const techHeadline = news.items.find((n) => n.category === 'AI' || n.category === 'Technology');
  if (techHeadline) {
    items.push({
      id: `feed-tech-${techHeadline.id}`,
      section: 'Technology & AI',
      title: techHeadline.title,
      summary: techHeadline.summary,
      country: techHeadline.country || 'Global',
      sourceName: techHeadline.sourceName,
      timestamp: techHeadline.publishedAt,
      url: techHeadline.url,
      isExternal: true,
    });
  }

  // 7. Verified Emergency Alert
  if (emergencies.items[0]) {
    const em = emergencies.items[0];
    items.push({
      id: `feed-em-${em.id}`,
      section: 'Global Emergency Alert',
      title: em.title,
      summary: em.summary,
      metric: em.severity,
      country: em.location,
      sourceName: em.sourceName,
      timestamp: em.publishedAt,
      url: '/emergencies',
      isExternal: false,
    });
  }

  // 8. Job Opportunity & Knowledge of the Day
  if (jobs.items[0]) {
    const j = jobs.items[0];
    items.push({
      id: `feed-job-${j.id}`,
      section: 'Career Opportunity',
      title: `${j.title} — ${j.company}`,
      summary: `${j.category} · ${j.country} · ${j.employmentType}`,
      country: j.country,
      sourceName: j.sourceName,
      timestamp: j.publishedAt,
      url: '/jobs',
      isExternal: false,
    });
  }

  items.push({
    id: `feed-know-${knowledge.knowledgeOfTheDay.id}`,
    section: 'Knowledge of the Day',
    title: knowledge.knowledgeOfTheDay.title,
    summary: knowledge.knowledgeOfTheDay.fact,
    country: 'Worldwide',
    sourceName: knowledge.knowledgeOfTheDay.sourceName,
    timestamp: knowledge.lastUpdated,
    url: '/knowledge',
    isExternal: false,
  });

  const payload: IntelligenceFeedResponse = {
    country: cleanCountry,
    city: cleanCity,
    items,
    lastUpdated: new Date().toISOString(),
    dataMode: 'live',
  };
  setCached(cacheKey, payload, 5 * 60 * 1000);
  return payload;
}
