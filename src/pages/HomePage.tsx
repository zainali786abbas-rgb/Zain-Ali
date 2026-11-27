import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CloudSun,
  Coins,
  Compass,
  Cpu,
  Droplets,
  ExternalLink,
  Flame,
  Globe,
  GraduationCap,
  LocateFixed,
  MapPin,
  Newspaper,
  Plane,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  Wind,
} from 'lucide-react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { NewsCard } from '../components/cards/NewsCard';
import { CitySelectorModal } from '../components/CitySelectorModal';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { ARTICLES } from '../data/articles';
import { COMPANY_PROFILES } from '../data/companies';
import type {
  CurrencyResponse,
  EmergencyIncident,
  JobPostingItem,
  MarketsResponse,
  NewsItem,
  SportsScoreItem,
  TrendingItem,
  WeatherResponse,
} from '../types';
import {
  formatDataModeLabel,
  formatInteger,
  formatNumber,
  formatTimestamp,
  formatWindDirection,
} from '../utils/formatters';
import { searchPlatformContent } from '../utils/searchEngine';

interface SnapshotState {
  weather: WeatherResponse | null;
  markets: MarketsResponse | null;
  currency: CurrencyResponse | null;
  topNews: NewsItem[];
  breakingNews: NewsItem[];
  pakistanNews: NewsItem[];
  worldNews: NewsItem[];
  techAiNews: NewsItem[];
  entertainmentNews: NewsItem[];
  trending: TrendingItem[];
  emergencies: EmergencyIncident[];
  sportsScores: SportsScoreItem[];
  cricketNews: NewsItem[];
  latestJobs: JobPostingItem[];
  newsStatus: string;
  newsSource: string;
  generatedAt: string | null;
  loading: boolean;
}

const EXPLORE_CATEGORIES = [
  {
    title: 'Global Live News',
    desc: '16 verified categories across Breaking, Pakistan, World Politics, Business, Tech, AI, and Environment.',
    to: '/news',
    icon: Newspaper,
    image: '/src/assets/images/hero_global_hub_1795780654277.jpg',
    imageAlt: 'International waterfront skyline at dawn',
  },
  {
    title: 'Local & Global Weather',
    desc: 'Automatic location detection, hourly rain probability, wind compass, UV index, and 7-day forecasts.',
    to: '/weather',
    icon: CloudSun,
    image: '/src/assets/images/category_weather_earth_1795780654801.jpg',
    imageAlt: 'Atmospheric clouds over coastal mountains',
  },
  {
    title: 'Financial Markets & Crypto',
    desc: 'Global stock indices, Gold & Silver in USD and Pakistan tola, Brent/WTI crude, crypto, and FX converter.',
    to: '/markets',
    icon: Coins,
    image: '/src/assets/images/category_markets_finance_1795780655156.jpg',
    imageAlt: 'Gold bullion bars and financial columns',
  },
  {
    title: 'Cricket & Global Sports',
    desc: 'Live cricket match scorecards, fixtures, international football, tennis, and match analysis guides.',
    to: '/sports',
    icon: Trophy,
    image: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
    imageAlt: 'International floodlit cricket stadium pitch',
  },
  {
    title: 'Accidents & Emergencies',
    desc: 'Verified USGS earthquakes, GDACS disasters, and official public safety & emergency advisories.',
    to: '/emergencies',
    icon: AlertTriangle,
    image: '/src/assets/images/poster_emergency_radar_1795784136007.jpg',
    imageAlt: 'Global meteorological and seismic emergency radar',
  },
  {
    title: 'Jobs & Career Portals',
    desc: 'Live remote & international listings plus official Pakistan FPSC, PPSC, NJP, HEC, and UN portals.',
    to: '/jobs',
    icon: Briefcase,
    image: '/src/assets/images/poster_jobs_careers_1795784132722.jpg',
    imageAlt: 'Modern architectural workspace and career planning desk',
  },
  {
    title: 'Company Reviews & Profiles',
    desc: 'Structured profiles of global and Pakistani companies with live delayed tickers and neutral strengths/risks.',
    to: '/companies',
    icon: Building2,
    image: '/src/assets/images/poster_companies_profiles_1795784132959.jpg',
    imageAlt: 'Contemporary financial district towers',
  },
  {
    title: 'Celebrity & Entertainment',
    desc: 'Verified entertainment news feeds alongside clearly labeled editorial career profiles with zero fake quotes.',
    to: '/entertainment',
    icon: Sparkles,
    image: '/src/assets/images/poster_entertainment_stage_1795784134266.jpg',
    imageAlt: 'Editorial cinema auditorium and broadcast stage',
  },
  {
    title: 'Technology & AI',
    desc: 'Artificial intelligence news, productivity tools, hardware checklists, and practical cybersecurity guides.',
    to: '/technology',
    icon: Cpu,
    image: '/src/assets/images/category_tech_ai_1795780656237.jpg',
    imageAlt: 'Silicon wafer and optical prism',
  },
  {
    title: 'Education & Scholarships',
    desc: 'Free university courses, official scholarship directories, programming paths, and interview prep.',
    to: '/education',
    icon: GraduationCap,
    image: '/src/assets/images/category_education_travel_1795780656380.jpg',
    imageAlt: 'Sunlit modern library reading hall',
  },
  {
    title: 'Travel & Lifestyle',
    desc: 'Official visa verification resources, destination planning, nutrition, and daily productivity.',
    to: '/travel',
    icon: Plane,
    image: '/src/assets/images/category_weather_earth_1795780654801.jpg',
    imageAlt: 'Coastal mountain landscape at sunrise',
  },
  {
    title: 'Daily Life Tools',
    desc: '19 fast browser tools: calculators, currency, unit & time zone converters, BMI, and loan EMI.',
    to: '/tools',
    icon: Calculator,
    image: '/src/assets/images/category_tech_ai_1795780656237.jpg',
    imageAlt: 'Precision engineering surface',
  },
];

const STOCK_SYMBOL_ORDER = [
  'KSE100.KA',
  '^GSPC',
  '^IXIC',
  '^DJI',
  '^FTSE',
  '^GDAXI',
  '^N225',
  '^HSI',
  '000001.SS',
];

export function HomePage() {
  const { selectedCity, detectLocation, detectingLocation, locationError } = useCity();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const [snapshot, setSnapshot] = useState<SnapshotState>({
    weather: null,
    markets: null,
    currency: null,
    topNews: [],
    breakingNews: [],
    pakistanNews: [],
    worldNews: [],
    techAiNews: [],
    entertainmentNews: [],
    trending: [],
    emergencies: [],
    sportsScores: [],
    cricketNews: [],
    latestJobs: [],
    newsStatus: 'loading',
    newsSource: '',
    generatedAt: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    setSnapshot((prev) => ({ ...prev, loading: true }));
    const params = new URLSearchParams({
      city: selectedCity.name,
      lat: String(selectedCity.lat),
      lon: String(selectedCity.lon),
    });

    fetch(`/api/snapshot?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSnapshot({
          weather: data.weather ?? null,
          markets: data.markets ?? null,
          currency: data.currency ?? null,
          topNews: Array.isArray(data.topNews) ? data.topNews : [],
          breakingNews: Array.isArray(data.breakingNews) ? data.breakingNews : [],
          pakistanNews: Array.isArray(data.pakistanNews) ? data.pakistanNews : [],
          worldNews: Array.isArray(data.worldNews) ? data.worldNews : [],
          techAiNews: Array.isArray(data.techAiNews) ? data.techAiNews : [],
          entertainmentNews: Array.isArray(data.entertainmentNews) ? data.entertainmentNews : [],
          trending: Array.isArray(data.trending) ? data.trending : [],
          emergencies: Array.isArray(data.emergencies) ? data.emergencies : [],
          sportsScores: Array.isArray(data.sportsScores) ? data.sportsScores : [],
          cricketNews: Array.isArray(data.cricketNews) ? data.cricketNews : [],
          latestJobs: Array.isArray(data.latestJobs) ? data.latestJobs : [],
          newsStatus: data.newsStatus ?? 'unavailable',
          newsSource: data.newsSource ?? 'Public News Feeds',
          generatedAt: data.generatedAt ?? null,
          loading: false,
        });
      })
      .catch(() => {
        if (!active) return;
        setSnapshot((prev) => ({ ...prev, loading: false, newsStatus: 'unavailable' }));
      });

    return () => {
      active = false;
    };
  }, [selectedCity.name, selectedCity.lat, selectedCity.lon]);

  const suggestions = useMemo(() => {
    if (searchQuery.trim().length < 2) return [];
    return searchPlatformContent(searchQuery).slice(0, 6);
  }, [searchQuery]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const goldQuote = snapshot.markets?.quotes.find((q) => q.symbol === 'GC=F');
  const silverQuote = snapshot.markets?.quotes.find((q) => q.symbol === 'SI=F');
  const brentQuote = snapshot.markets?.quotes.find((q) => q.symbol === 'BZ=F');
  const wtiQuote = snapshot.markets?.quotes.find((q) => q.symbol === 'CL=F');
  const sp500Quote = snapshot.markets?.quotes.find((q) => q.symbol === '^GSPC');
  const usdPkr = snapshot.currency?.rates?.['PKR'];
  const leadNews = snapshot.topNews[0];

  const stockIndices = useMemo(() => {
    const quotes = snapshot.markets?.quotes ?? [];
    return STOCK_SYMBOL_ORDER.map((sym) => quotes.find((q) => q.symbol === sym)).filter(
      (q): q is NonNullable<typeof q> => Boolean(q),
    );
  }, [snapshot.markets]);

  return (
    <>
      <SeoHead
        title="Daily Life Helper – Global Live News, Markets, Weather, Sports, Jobs & Tools"
        description="Everything you need to know, all in one place. Live global news, trending updates, local weather with geolocation, stock markets, gold & oil prices, cricket scores, verified jobs, company profiles, and daily tools."
        path="/"
      />

      {/* 1. HERO SECTION */}
      <section className="relative bg-black text-white overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="/src/assets/images/hero_global_hub_1795780654277.jpg"
            alt="Global waterfront skyline representing international connectivity"
            eager
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/75 to-black" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-emerald-400">
              <span>Daily Life Helper</span>
              <span aria-hidden="true">·</span>
              <span className="text-zinc-300">Global Live Information Platform</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1 text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>
                  {selectedCity.name}, {selectedCity.country}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void detectLocation();
                }}
                disabled={detectingLocation}
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-60"
              >
                <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{detectingLocation ? 'Detecting...' : 'Detect My Location'}</span>
              </button>
            </div>

            {locationError && (
              <p className="text-xs text-zinc-300 bg-zinc-900/90 border border-zinc-800 rounded-lg px-3 py-2 max-w-xl">
                {locationError}
              </p>
            )}

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Everything You Need to Know, All in One Place.
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              Verified international news, automatic local weather, global stock markets, bullion &amp; crypto rates, cricket scores, emergency advisories, career portals, and practical everyday tools.
            </p>

            {/* Global Search Bar */}
            <div className="relative max-w-2xl pt-2">
              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Search news, jobs, companies, gold rates, weather cities, or tools..."
                    aria-label="Global search"
                    className="w-full pl-10 pr-4 py-3 text-sm text-white bg-zinc-900 rounded-lg border border-zinc-700 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 text-sm font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Search Platform
                </button>
                <a
                  href="#explore-categories"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore All Hubs</span>
                  <ArrowRight className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                </a>
              </form>

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-zinc-900 text-white border border-zinc-700 shadow-2xl z-30 overflow-hidden">
                  {suggestions.map((s) => (
                    <Link
                      key={s.id}
                      to={s.path}
                      onClick={() => setShowSuggestions(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-zinc-800 border-b border-zinc-800 last:border-b-0"
                    >
                      <span className="font-medium truncate pr-3">{s.title}</span>
                      <span className="text-xs text-emerald-400 shrink-0">{s.category}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Shortcuts */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="text-zinc-400 mr-1">Quick Shortcuts:</span>
              {[
                { label: 'My Feed', to: '/feed' },
                { label: 'AI Assistant', to: '/ai-assistant' },
                { label: 'World Explorer', to: '/world-explorer' },
                { label: 'Live News', to: '/news' },
                { label: 'Markets & Crypto', to: '/markets' },
                { label: 'Price Alerts', to: '/price-alerts' },
                { label: 'Fuel Explorer', to: '/fuel-prices' },
                { label: 'Flights', to: '/flights' },
                { label: 'Knowledge & Quiz', to: '/knowledge' },
                { label: 'Infographics', to: '/infographics' },
                { label: 'Planner', to: '/planner' },
                { label: '24 Tools', to: '/tools' },
              ].map((shortcut) => (
                <Link
                  key={shortcut.to}
                  to={shortcut.to}
                  className="px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-100 hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1B. GLOBAL SUPER-PLATFORM INTELLIGENCE MODULES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Global Intelligence, Trackers &amp; Daily Workspace
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Personalized for {selectedCity.name}, {selectedCity.country} — launch AI research, interactive country comparisons, scheduled price alerts, live radar, and planners.
            </p>
          </div>
          <Link to="/dashboard" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Open My Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              tag: 'AI Daily Assistant',
              title: 'Ask in English, Urdu & Roman Urdu',
              desc: 'Search-grounded research, article summarization, country comparisons & market explanations.',
              to: '/ai-assistant',
            },
            {
              tag: 'Personalized Briefing',
              title: `${selectedCity.country} Intelligence Feed`,
              desc: 'Country & city feed combining weather, national news, gold/fuel prices, FX & careers.',
              to: '/feed',
            },
            {
              tag: 'Interactive World Explorer',
              title: '200+ Countries & Comparison',
              desc: 'Flags, capitals, populations, FX rates, capital weather, filtered news & holidays.',
              to: '/world-explorer',
            },
            {
              tag: 'Smart Price Alerts',
              title: '5-Min Market & Fuel Monitor',
              desc: 'Automated threshold & % alerts for Gold, Oil, Forex, Crypto, Stocks, Fuel & Produce.',
              to: '/price-alerts',
            },
            {
              tag: 'Knowledge & Daily Quiz',
              title: 'Wikipedia History & OpenTDB Quiz',
              desc: '13 science, space, AI, geography & nature categories with Knowledge of the Day.',
              to: '/knowledge',
            },
            {
              tag: 'Daily Infographic Center',
              title: '15 Live Data Visuals + PNG',
              desc: 'Verified bullion, FX, weather & crop charts ready to save or export cleanly as PNG.',
              to: '/infographics',
            },
            {
              tag: 'Trackers & Logistics',
              title: 'Live Flights & Cargo Ports',
              desc: 'Airborne ADS-B flight radar alongside maritime ports, shipping news & carrier links.',
              to: '/flights',
            },
            {
              tag: 'Fuel, Agri & Property',
              title: 'PSO Fuel, AMIS Mandis & Housing',
              desc: 'Petrol/diesel tariffs, Punjab crop mandis, agri weather & mortgage/rental yield tools.',
              to: '/agriculture',
            },
          ].map((hub) => (
            <Link
              key={hub.to}
              to={hub.to}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 hover:border-emerald-500/60 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-emerald-400">{hub.tag}</div>
                <h3 className="text-base font-semibold text-white mt-1">{hub.title}</h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">{hub.desc}</p>
              </div>
              <span className="text-xs font-semibold text-emerald-400">Open Module &rarr;</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. GLOBAL BREAKING NEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Global Breaking News</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Recent verified headlines published within the last 18 hours from identifiable news organizations.
            </p>
          </div>
          <Link to="/news" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Open News Center
          </Link>
        </div>

        {snapshot.breakingNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {snapshot.breakingNews.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-zinc-300">
            <span>
              {snapshot.loading
                ? 'Checking verified international feeds for recent breaking dispatches...'
                : 'No new breaking alerts flagged in the last 18 hours. Explore the full Live News Center for current world & Pakistan reporting.'}
            </span>
            <Link to="/news" className="text-emerald-400 font-semibold hover:underline whitespace-nowrap">
              Browse 16 News Categories
            </Link>
          </div>
        )}
      </section>

      {/* 3. TRENDING AROUND THE WORLD */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                <Flame className="w-6 h-6 text-emerald-400" aria-hidden="true" />
                <span>Trending Around the World</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                High-interest developments across markets, commodities, sports, natural hazards, and technology.
              </p>
            </div>
            <Link to="/trending" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              View All Trending
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {snapshot.trending.length > 0 ? (
              snapshot.trending.slice(0, 6).map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col justify-between hover:border-emerald-500/60 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/9] bg-zinc-950 overflow-hidden">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
                        <span className="font-semibold text-emerald-400">{item.indicator}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.marketOrCountry}</span>
                      </div>
                      <h3 className="text-base font-semibold text-white leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">{item.explanation}</p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-zinc-500 tabular-nums">
                      {item.sourceName} · {formatTimestamp(item.publishedAt)}
                    </span>
                    {item.isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:underline shrink-0"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link to={item.url} className="font-semibold text-emerald-400 hover:underline shrink-0">
                        Open
                      </Link>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="lg:col-span-3 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
                {snapshot.loading
                  ? 'Loading live global trending topics...'
                  : 'Trending feed is temporarily unavailable. Visit individual hubs below for live updates.'}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. TODAY'S GLOBAL SNAPSHOT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Today&apos;s Global Snapshot
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Verified feeds showing current weather, bullion benchmarks, energy prices, currency exchange, equities, and headlines.
            </p>
          </div>
          <div className="text-xs text-zinc-400 tabular-nums">
            {snapshot.loading
              ? 'Refreshing live feeds...'
              : `Last synced: ${formatTimestamp(snapshot.generatedAt)}`}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Weather */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <CloudSun className="w-4 h-4" aria-hidden="true" />
                  Current Weather
                </span>
                <span>{snapshot.weather ? formatDataModeLabel(snapshot.weather.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {snapshot.weather?.current
                  ? `${Math.round(snapshot.weather.current.temperature)}°C`
                  : snapshot.loading
                    ? '...'
                    : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1">
                {snapshot.weather?.current?.condition ?? snapshot.weather?.error ?? 'Waiting for feed'} ·{' '}
                {selectedCity.name}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(snapshot.weather?.lastUpdated)}</span>
              <Link to="/weather" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Gold */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Coins className="w-4 h-4" aria-hidden="true" />
                  Gold Price
                </span>
                <span>{goldQuote ? formatDataModeLabel(goldQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {goldQuote?.price ? `$${formatNumber(goldQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1 tabular-nums">
                USD / troy oz ·{' '}
                {snapshot.markets?.pakistanBullion
                  ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.perTola24k)} / tola (24K est.)`
                  : 'Global Bullion'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(goldQuote?.lastUpdated)}</span>
              <Link to="/markets" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Silver */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Coins className="w-4 h-4" aria-hidden="true" />
                  Silver Price
                </span>
                <span>{silverQuote ? formatDataModeLabel(silverQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {silverQuote?.price ? `$${formatNumber(silverQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1 tabular-nums">
                USD / troy oz ·{' '}
                {snapshot.markets?.pakistanBullion
                  ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.silverPerTolaPkr)} / tola`
                  : 'International Silver'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(silverQuote?.lastUpdated)}</span>
              <Link to="/markets" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Brent Crude */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4" aria-hidden="true" />
                  Brent Crude Oil
                </span>
                <span>{brentQuote ? formatDataModeLabel(brentQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {brentQuote?.price ? `$${formatNumber(brentQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1">USD per barrel · Global Energy Benchmark</div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(brentQuote?.lastUpdated)}</span>
              <Link to="/markets#energy" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Currency */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  Currency Exchange
                </span>
                <span>{snapshot.currency ? formatDataModeLabel(snapshot.currency.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {typeof usdPkr === 'number' ? `PKR ${formatNumber(usdPkr, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1 tabular-nums">1 USD to PKR · Interbank Mid-Market</div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(snapshot.currency?.lastUpdated)}</span>
              <Link to="/markets#currency" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* S&P 500 */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  S&amp;P 500 Benchmark
                </span>
                <span>{sp500Quote ? formatDataModeLabel(sp500Quote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {sp500Quote?.price ? formatNumber(sp500Quote.price, 2) : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-300 mt-1 tabular-nums">
                US Equities ·{' '}
                {sp500Quote?.changePercent !== null && sp500Quote?.changePercent !== undefined
                  ? `${sp500Quote.changePercent >= 0 ? '+' : ''}${sp500Quote.changePercent}%`
                  : 'Market Index'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">{formatTimestamp(sp500Quote?.lastUpdated)}</span>
              <Link to="/markets#indices" className="font-semibold text-emerald-400 hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Lead Headline */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between sm:col-span-2">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4" aria-hidden="true" />
                  Latest Lead Headline
                </span>
                <span>
                  {leadNews ? `${leadNews.sourceName} · ${leadNews.category}` : formatDataModeLabel(snapshot.newsStatus)}
                </span>
              </div>
              <div className="text-lg font-semibold text-white leading-snug">
                {leadNews
                  ? leadNews.title
                  : snapshot.loading
                    ? 'Loading latest verified headlines...'
                    : 'Live news RSS feed currently unavailable.'}
              </div>
              <p className="text-xs text-zinc-300 mt-2 line-clamp-2">
                {leadNews
                  ? leadNews.summary
                  : 'Visit the Global News section to retry public feeds or browse our original Knowledge Hub articles.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 tabular-nums">
                {leadNews ? formatTimestamp(leadNews.publishedAt) : formatTimestamp(snapshot.generatedAt)}
              </span>
              <Link to="/news" className="font-semibold text-emerald-400 hover:underline">
                View All News
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LOCAL WEATHER (AUTO-DETECT + FALLBACK) */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Local Weather · {selectedCity.name}
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Automatic location detection (permission-based) or manual city lookup worldwide.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void detectLocation();
                }}
                disabled={detectingLocation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300 transition-colors disabled:opacity-60"
              >
                <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{detectingLocation ? 'Locating...' : 'Auto-Detect Location'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-zinc-900 border border-zinc-700 text-white hover:border-emerald-500 transition-colors"
              >
                Change City
              </button>
              <Link to="/weather" className="text-xs font-semibold text-emerald-400 hover:underline ml-1">
                Full 7-Day Forecast
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs text-emerald-400 font-semibold">
                {selectedCity.name}, {selectedCity.country}
                {selectedCity.isAutoDetected ? ' · Auto-Detected' : ''}
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-bold font-mono tabular-nums text-white">
                  {snapshot.weather?.current ? `${Math.round(snapshot.weather.current.temperature)}°C` : '--'}
                </span>
                <span className="text-sm text-zinc-300">
                  {snapshot.weather?.current?.condition ?? 'Fetching local atmospheric feed...'}
                </span>
              </div>
              <div className="text-xs text-zinc-400">
                {snapshot.weather?.stationNote ??
                  'Coordinates resolved via Open-Meteo nearest atmospheric forecast grid.'}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-zinc-400">Feels Like</div>
                <div className="text-base font-mono font-semibold text-white mt-1 tabular-nums">
                  {snapshot.weather?.current ? `${Math.round(snapshot.weather.current.apparentTemperature)}°C` : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-zinc-400">Rain Chance</div>
                <div className="text-base font-mono font-semibold text-white mt-1 tabular-nums">
                  {snapshot.weather?.current?.precipitationProb !== null &&
                  snapshot.weather?.current?.precipitationProb !== undefined
                    ? `${snapshot.weather.current.precipitationProb}%`
                    : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-zinc-400 flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Wind</span>
                </div>
                <div className="text-base font-mono font-semibold text-white mt-1 tabular-nums">
                  {snapshot.weather?.current
                    ? `${Math.round(snapshot.weather.current.windSpeed)} km/h ${formatWindDirection(snapshot.weather.current.windDirection)}`
                    : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-zinc-400">Humidity / UV</div>
                <div className="text-base font-mono font-semibold text-white mt-1 tabular-nums">
                  {snapshot.weather?.current
                    ? `${snapshot.weather.current.humidity}% · UV ${snapshot.weather.current.uvIndex ?? '--'}`
                    : '--'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INTERNATIONAL STOCK MARKETS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">International Stock Markets</h2>
            <p className="text-sm text-zinc-400 mt-1">
              PSX KSE-100, US, European, and Asian equity benchmarks with exchange timezone notes.
            </p>
          </div>
          <Link to="/markets#indices" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Open Full Markets Center
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stockIndices.map((idx) => (
            <div
              key={idx.symbol}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">{idx.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5 truncate">
                  {idx.exchangeTimezone || idx.marketState} · {formatDataModeLabel(idx.dataMode)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-base font-bold font-mono tabular-nums text-white">
                  {idx.price !== null ? formatNumber(idx.price, 2) : 'Unavailable'}
                </div>
                <div
                  className={`text-xs font-mono tabular-nums ${
                    idx.changePercent === null
                      ? 'text-zinc-400'
                      : idx.changePercent >= 0
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                  }`}
                >
                  {idx.changePercent !== null
                    ? `${idx.changePercent >= 0 ? '+' : ''}${idx.changePercent.toFixed(2)}%`
                    : '--'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. GOLD, SILVER & OIL PRICES */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Gold, Silver &amp; Oil Prices</h2>
              <p className="text-sm text-zinc-400 mt-1">
                International spot futures alongside spot-derived Pakistan 24K/22K bullion estimates and crude oil benchmarks.
              </p>
            </div>
            <Link to="/markets" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              Bullion &amp; Energy Tables
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
              <div className="text-xs font-semibold text-emerald-400 mb-2">Pakistan Gold 24K (Spot Est.)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {snapshot.markets?.pakistanBullion
                  ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.perTola24k)}`
                  : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                Per Tola (11.664g) · 22K: PKR{' '}
                {snapshot.markets?.pakistanBullion
                  ? formatInteger(snapshot.markets.pakistanBullion.perTola22k)
                  : '--'}
              </div>
            </div>

            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
              <div className="text-xs font-semibold text-emerald-400 mb-2">International Gold (XAU)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {goldQuote?.price ? `$${formatNumber(goldQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-400 mt-1">USD per troy ounce · COMEX</div>
            </div>

            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
              <div className="text-xs font-semibold text-emerald-400 mb-2">International Silver (XAG)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {silverQuote?.price ? `$${formatNumber(silverQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                PKR{' '}
                {snapshot.markets?.pakistanBullion
                  ? formatInteger(snapshot.markets.pakistanBullion.silverPerTolaPkr)
                  : '--'}{' '}
                / tola (est.)
              </div>
            </div>

            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
              <div className="text-xs font-semibold text-emerald-400 mb-2">Crude Oil (Brent / WTI)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white">
                {brentQuote?.price ? `$${formatNumber(brentQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                Brent / bbl · WTI: {wtiQuote?.price ? `$${formatNumber(wtiQuote.price, 2)}` : '--'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LATEST PAKISTAN NEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Latest Pakistan News</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Verified national reporting across economy, policy, education, energy, and regional cities.
            </p>
          </div>
          <Link to="/news" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            View Pakistan Feed
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {snapshot.pakistanNews.length > 0 ? (
            snapshot.pakistanNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
              {snapshot.loading ? 'Loading Pakistan news feed...' : 'Visit Global News to view verified Pakistan updates.'}
            </div>
          )}
        </div>
      </section>

      {/* 9. LATEST WORLD NEWS */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Latest World News</h2>
              <p className="text-sm text-zinc-400 mt-1">
                International affairs, diplomacy, trade, and global developments from public newsrooms.
              </p>
            </div>
            <Link to="/news" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              View World Feed
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {snapshot.worldNews.length > 0 ? (
              snapshot.worldNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
            ) : (
              <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
                {snapshot.loading ? 'Loading international news feed...' : 'Visit Global News to view verified world updates.'}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. CRICKET & SPORTS UPDATES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              <span>Cricket &amp; Sports Updates</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Live cricket scorecards from ESPNcricinfo alongside verified cricket and international sports headlines.
            </p>
          </div>
          <Link to="/sports" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Open Sports Center
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
            {snapshot.sportsScores.length > 0 ? (
              snapshot.sportsScores.slice(0, 4).map((m) => (
                <a
                  key={m.id}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                    <span className="font-semibold text-emerald-400">
                      {m.isLive ? 'Live Match' : m.sport}
                    </span>
                    <span>{m.sourceName}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{m.title}</div>
                  <div className="text-xs text-zinc-300 mt-1">{m.statusText}</div>
                </a>
              ))
            ) : (
              <div className="p-5 text-sm text-zinc-300">
                {snapshot.loading ? 'Fetching cricket scorecards...' : 'Open Sports Center to check live match feeds.'}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {snapshot.cricketNews.slice(0, 2).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 11. ACCIDENT & EMERGENCY UPDATES */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-emerald-400" aria-hidden="true" />
                <span>Accident &amp; Emergency Updates</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Verified USGS seismic bulletins, GDACS disaster alerts, and recent safety reports—no invented casualty figures.
              </p>
            </div>
            <Link to="/emergencies" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              All Safety Bulletins
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {snapshot.emergencies.length > 0 ? (
              snapshot.emergencies.slice(0, 4).map((ev) => (
                <article key={ev.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="font-semibold text-emerald-400">{ev.incidentType}</span>
                      <span>{ev.status}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">{ev.title}</h3>
                    <p className="text-xs text-zinc-300 line-clamp-2">{ev.summary}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-zinc-500 truncate pr-2">{ev.sourceName}</span>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-semibold hover:underline shrink-0"
                    >
                      Official Source
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
                {snapshot.loading ? 'Checking USGS & GDACS emergency feeds...' : 'Open Emergency Updates for official alert bulletins.'}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 12. LATEST JOB OPPORTUNITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              <span>Latest Job Opportunities</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Live remote and international roles paired with official Pakistan FPSC, PPSC, NJP, and HEC portals.
            </p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Browse Jobs &amp; Portals
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {snapshot.latestJobs.length > 0 ? (
            snapshot.latestJobs.slice(0, 4).map((job) => (
              <article key={job.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="font-semibold text-emerald-400">{job.category}</span>
                    <span>{job.employmentType}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">{job.title}</h3>
                  <div className="text-xs text-zinc-300 truncate">{job.company} · {job.country}</div>
                  <div className="text-xs text-zinc-400 truncate">{job.salary}</div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">{job.sourceName}</span>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 font-semibold hover:underline"
                  >
                    Apply
                  </a>
                </div>
              </article>
            ))
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
              {snapshot.loading ? 'Fetching verified job boards...' : 'Visit Jobs & Career Opportunities to browse active openings and official portals.'}
            </div>
          )}
        </div>
      </section>

      {/* 13. TECHNOLOGY & AI NEWS */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Technology &amp; AI News</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Software, semiconductors, artificial intelligence research, and digital infrastructure updates.
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <Link to="/technology" className="text-zinc-300 hover:text-emerald-400 transition-colors">
                Tech Guides
              </Link>
              <Link to="/news" className="text-emerald-400 hover:underline">
                All Tech &amp; AI News
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {snapshot.techAiNews.slice(0, 4).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 14. CELEBRITY & ENTERTAINMENT NEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Celebrity &amp; Entertainment News</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Verified film, television, and cultural journalism alongside clearly labeled editorial career profiles.
            </p>
          </div>
          <Link to="/entertainment" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            Entertainment Hub
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {snapshot.entertainmentNews.length > 0 ? (
            snapshot.entertainmentNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-300">
              {snapshot.loading ? 'Loading entertainment feed...' : 'Visit Entertainment Hub for verified cultural stories and editorial career profiles.'}
            </div>
          )}
        </div>
      </section>

      {/* 15. COMPANY REVIEWS & PROFILES */}
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Company Reviews &amp; Profiles</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Fact-checked business overviews, product lines, strengths, and limitations across global and Pakistani firms.
              </p>
            </div>
            <Link to="/companies" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              All {COMPANY_PROFILES.length} Companies
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMPANY_PROFILES.slice(0, 4).map((c) => (
              <Link
                key={c.slug}
                to="/companies"
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-emerald-500/60 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="font-mono font-bold text-emerald-400">{c.shortMark}</span>
                    <span>{c.industry}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{c.name}</h3>
                  <p className="text-xs text-zinc-300 line-clamp-3 leading-relaxed">{c.overview}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                  <span>{c.country}</span>
                  <span className="text-emerald-400 font-semibold">Read Profile</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 16. FEATURED ARTICLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">Featured Articles</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Original analysis across international markets, cricket strategy, AI, careers, and global news.
            </p>
          </div>
          <Link
            to="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>View All {ARTICLES.length} Articles</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ARTICLES.slice(0, 6).map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>

      {/* 17. EXPLORE ALL CATEGORIES */}
      <section id="explore-categories" className="bg-zinc-950 border-t border-zinc-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                <Compass className="w-6 h-6 text-emerald-400" aria-hidden="true" />
                <span>Explore All Categories</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Every dedicated hub on Daily Life Helper—built for clear facts, verified updates, and daily utility.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPLORE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.to}
                  className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col hover:border-emerald-500/60 transition-colors"
                >
                  <div className="aspect-[16/10] bg-zinc-950 overflow-hidden relative">
                    <ImageWithFallback src={cat.image} alt={cat.imageAlt} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-white font-semibold text-base mb-1.5">
                        <Icon className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        <h3>{cat.title}</h3>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">{cat.desc}</p>
                    </div>
                    <Link
                      to={cat.to}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:underline"
                    >
                      <span>Open Hub</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CitySelectorModal isOpen={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </>
  );
}
