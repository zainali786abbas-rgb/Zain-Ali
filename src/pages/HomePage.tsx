import { FormEvent, Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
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
import { AnimatePresence, motion } from 'motion/react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { NewsCard } from '../components/cards/NewsCard';
import { CitySelectorModal } from '../components/CitySelectorModal';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { AdPlacementSlot } from '../components/AdPlacementSlot';
import { EASE_OUT_EXPO, FadeInSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import {
  DEFAULT_SECTIONS_ORDER,
  type HomepageSectionsConfig,
  useSiteConfig,
} from '../context/SiteConfigContext';
import { ARTICLES } from '../data/articles';
import { COMPANY_PROFILES } from '../data/companies';
import { mapCmsArticleToArticleItem } from '../utils/cmsArticles';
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
    desc: '24 fast browser tools: calculators, currency, unit & time zone converters, BMI, and loan EMI.',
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
  const { siteConfig, cmsArticles, marketControls } = useSiteConfig();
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

  const mergedArticles = useMemo(() => {
    const publishedCms = cmsArticles
      .filter((a) => a.status === 'published' && !a.deletedAt)
      .sort((a, b) => Number(b.featured) - Number(a.featured))
      .map(mapCmsArticleToArticleItem);
    const seen = new Set(publishedCms.map((a) => a.slug));
    return [...publishedCms, ...ARTICLES.filter((a) => !seen.has(a.slug))];
  }, [cmsArticles]);

  const orderedSectionKeys = useMemo(() => {
    const base = Array.isArray(siteConfig.sectionsOrder) && siteConfig.sectionsOrder.length > 0
      ? siteConfig.sectionsOrder
      : DEFAULT_SECTIONS_ORDER;
    const unique: Array<keyof HomepageSectionsConfig> = [];
    for (const k of [...base, ...DEFAULT_SECTIONS_ORDER]) {
      if (!unique.includes(k) && siteConfig.sections[k]) {
        unique.push(k);
      }
    }
    return unique;
  }, [siteConfig.sectionsOrder, siteConfig.sections]);

  return (
    <>
      <SeoHead
        title="Daily Life Helper – Global Live News, Markets, Weather, Sports, Jobs & Tools"
        description="Everything you need to know, all in one place. Live global news, trending updates, local weather with geolocation, stock markets, gold & oil prices, cricket scores, verified jobs, company profiles, and daily tools."
        path="/"
      />

      {/* 1. HERO SECTION */}
      <section className="relative bg-black text-[#FFFFFF] overflow-hidden border-b border-zinc-800">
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
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="max-w-3xl space-y-5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#3B82F6]">
              <span className="font-semibold">{siteConfig.siteTitle}</span>
              <span aria-hidden="true" className="text-[#FFFFFF]">·</span>
              <span className="text-[#FFFFFF]">{siteConfig.siteTagline}</span>
              <span aria-hidden="true" className="text-[#FFFFFF]">·</span>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1 text-[#FFFFFF] underline underline-offset-4 hover:text-[#22C55E] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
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
                className="inline-flex items-center gap-1 text-[#22C55E] hover:underline transition-colors disabled:opacity-60"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${detectingLocation ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{detectingLocation ? 'Detecting...' : 'Detect My Location'}</span>
              </button>
            </div>

            {locationError && (
              <p className="text-xs text-[#EF4444] bg-zinc-900/90 border border-[#EF4444]/40 rounded-lg px-3 py-2 max-w-xl">
                {locationError}
              </p>
            )}

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#22C55E] leading-[1.12]">
              {siteConfig.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#FFFFFF] leading-relaxed max-w-2xl">
              {siteConfig.heroSubtitle}
            </p>

            {/* Global Search Bar */}
            <div className="relative max-w-2xl pt-2">
              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#FFFFFF] absolute left-3.5 top-1/2 -translate-y-1/2"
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
                    className="w-full pl-10 pr-4 py-3 text-sm text-[#FFFFFF] bg-zinc-900 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E] transition-shadow"
                  />
                </div>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  className="px-5 py-3 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Search Platform
                </motion.button>
                <a
                  href="#explore-categories"
                  className="group inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold text-[#FFFFFF] bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-[#22C55E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore All Hubs</span>
                  <ArrowRight className="w-4 h-4 text-[#22C55E] group-hover:translate-x-0.5 transition-transform duration-150" aria-hidden="true" />
                </a>
              </form>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
                    className="absolute left-0 right-0 mt-1.5 rounded-xl bg-zinc-900 text-[#FFFFFF] border border-zinc-700 shadow-2xl z-30 overflow-hidden"
                  >
                    {suggestions.map((s) => (
                      <Link
                        key={s.id}
                        to={s.path}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-zinc-800 border-b border-zinc-800 last:border-b-0 transition-colors"
                      >
                        <span className="font-medium text-[#FFFFFF] truncate pr-3">{s.title}</span>
                        <span className="text-xs font-semibold text-[#3B82F6] shrink-0">{s.category}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Shortcuts */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="text-[#FFFFFF] mr-1">Quick Shortcuts:</span>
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
                  className="px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF] hover:text-[#22C55E] transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <ScopedAnnouncementBanner
        section="homepage"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
      />

      {((blocks: Record<keyof HomepageSectionsConfig, ReactNode>) =>
        orderedSectionKeys.map((sectionKey, idx) => (
          <Fragment key={sectionKey}>
            {blocks[sectionKey]}
            {idx === Math.min(3, orderedSectionKeys.length - 1) && (
              <AdPlacementSlot
                slotId="homepage_mid"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"
              />
            )}
          </Fragment>
        )))({
      intelligenceModules: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <FadeInSection>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#22C55E]">
                Global Intelligence, Trackers &amp; Daily Workspace
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Personalized for {selectedCity.name}, {selectedCity.country} — launch AI research, interactive country comparisons, scheduled price alerts, live radar, and planners.
              </p>
            </div>
            <Link to="/dashboard" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              Open My Dashboard
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
              <StaggerItem key={hub.to} className="h-full">
                <Link
                  to={hub.to}
                  className="interactive-lift h-full rounded-xl bg-zinc-900 border border-zinc-800 p-4 hover:border-[#22C55E]/60 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#3B82F6]">{hub.tag}</div>
                    <h3 className="text-base font-bold text-[#3B82F6] mt-1">{hub.title}</h3>
                    <p className="text-xs text-[#FFFFFF] mt-1 line-clamp-2">{hub.desc}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#22C55E]">Open Module &rarr;</span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </FadeInSection>
      </section>
      ),
      breakingNews: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#EF4444]">Global Breaking News</h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Recent verified headlines published within the last 18 hours from identifiable news organizations.
            </p>
          </div>
          <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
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
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#FFFFFF]">
            <span>
              {snapshot.loading
                ? 'Checking verified international feeds for recent breaking dispatches...'
                : 'No new breaking alerts flagged in the last 18 hours. Explore the full Live News Center for current world & Pakistan reporting.'}
            </span>
            <Link to="/news" className="text-[#22C55E] font-semibold hover:underline whitespace-nowrap">
              Browse 16 News Categories
            </Link>
          </div>
        )}
      </section>
      ),
      trending: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <FadeInSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#EF4444] flex items-center gap-2">
                <Flame className="w-6 h-6 text-[#EF4444]" aria-hidden="true" />
                <span>Trending Around the World</span>
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                High-interest developments across markets, commodities, sports, natural hazards, and technology.
              </p>
            </div>
            <Link to="/trending" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              View All Trending
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {snapshot.trending.length > 0 ? (
              snapshot.trending.slice(0, 6).map((item) => (
                <motion.article
                  key={item.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  className="group rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col justify-between hover:border-[#22C55E]/60 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/9] bg-zinc-950 overflow-hidden">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FFFFFF]">
                        <span className="font-semibold text-[#EF4444]">{item.indicator}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.marketOrCountry}</span>
                      </div>
                      <h3 className="text-base font-bold text-[#3B82F6] leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#FFFFFF] line-clamp-2 leading-relaxed">{item.explanation}</p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-[#FFFFFF] tabular-nums">
                      {item.sourceName} · {formatTimestamp(item.publishedAt)}
                    </span>
                    {item.isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:underline shrink-0"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link to={item.url} className="font-semibold text-[#22C55E] hover:underline shrink-0">
                        Open
                      </Link>
                    )}
                  </div>
                </motion.article>
              ))
            ) : (
              <div className="lg:col-span-3 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
                {snapshot.loading
                  ? 'Loading live global trending topics...'
                  : 'Trending feed is temporarily unavailable. Visit individual hubs below for live updates.'}
              </div>
            )}
          </div>
        </FadeInSection>
      </section>
      ),
      globalSnapshot: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <FadeInSection>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">
                Today&apos;s Global Snapshot
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Verified feeds showing current weather, bullion benchmarks, energy prices, currency exchange, equities, and headlines.
              </p>
            </div>
            <div className="text-xs text-[#FFFFFF] tabular-nums">
              {snapshot.loading
                ? 'Refreshing live feeds...'
                : `Last synced: ${formatTimestamp(snapshot.generatedAt)}`}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Weather */}
            <div className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <CloudSun className="w-4 h-4" aria-hidden="true" />
                  Current Weather
                </span>
                <span>{snapshot.weather ? formatDataModeLabel(snapshot.weather.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {snapshot.weather?.current
                  ? `${Math.round(snapshot.weather.current.temperature)}°C`
                  : snapshot.loading
                    ? '...'
                    : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1">
                {snapshot.weather?.current?.condition ?? snapshot.weather?.error ?? 'Waiting for feed'} ·{' '}
                {selectedCity.name}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(snapshot.weather?.lastUpdated)}</span>
              <Link to="/weather" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Gold */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Coins className="w-4 h-4" aria-hidden="true" />
                  Gold Price
                </span>
                <span>{goldQuote ? formatDataModeLabel(goldQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {goldQuote?.price ? `$${formatNumber(goldQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                USD / troy oz ·{' '}
                {snapshot.markets?.pakistanBullion
                  ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.perTola24k)} / tola (24K est.)`
                  : 'Global Bullion'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(goldQuote?.lastUpdated)}</span>
              <Link to="/markets" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Silver */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Coins className="w-4 h-4" aria-hidden="true" />
                  Silver Price
                </span>
                <span>{silverQuote ? formatDataModeLabel(silverQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {silverQuote?.price ? `$${formatNumber(silverQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                USD / troy oz ·{' '}
                {snapshot.markets?.pakistanBullion
                  ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.silverPerTolaPkr)} / tola`
                  : 'International Silver'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(silverQuote?.lastUpdated)}</span>
              <Link to="/markets" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Brent Crude */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Droplets className="w-4 h-4" aria-hidden="true" />
                  Brent Crude Oil
                </span>
                <span>{brentQuote ? formatDataModeLabel(brentQuote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {brentQuote?.price ? `$${formatNumber(brentQuote.price, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1">USD per barrel · Global Energy Benchmark</div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(brentQuote?.lastUpdated)}</span>
              <Link to="/markets#energy" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Currency */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  Currency Exchange
                </span>
                <span>{snapshot.currency ? formatDataModeLabel(snapshot.currency.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {typeof usdPkr === 'number' ? `PKR ${formatNumber(usdPkr, 2)}` : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">1 USD to PKR · Interbank Mid-Market</div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(snapshot.currency?.lastUpdated)}</span>
              <Link to="/markets#currency" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* S&P 500 */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  S&amp;P 500 Benchmark
                </span>
                <span>{sp500Quote ? formatDataModeLabel(sp500Quote.dataMode) : 'Loading'}</span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                {sp500Quote?.price ? formatNumber(sp500Quote.price, 2) : snapshot.loading ? '...' : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                US Equities ·{' '}
                {sp500Quote?.changePercent !== null && sp500Quote?.changePercent !== undefined
                  ? `${sp500Quote.changePercent >= 0 ? '+' : ''}${sp500Quote.changePercent}%`
                  : 'Market Index'}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(sp500Quote?.lastUpdated)}</span>
              <Link to="/markets#indices" className="font-semibold text-[#22C55E] hover:underline">
                View Details
              </Link>
            </div>
          </div>

          {/* Lead Headline */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between sm:col-span-2">
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-3">
                <span className="font-semibold text-[#EF4444] flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4" aria-hidden="true" />
                  Latest Lead Headline
                </span>
                <span>
                  {leadNews ? `${leadNews.sourceName} · ${leadNews.category}` : formatDataModeLabel(snapshot.newsStatus)}
                </span>
              </div>
              <div className="text-lg font-bold text-[#EF4444] leading-snug">
                {leadNews
                  ? leadNews.title
                  : snapshot.loading
                    ? 'Loading latest verified headlines...'
                    : 'Live news RSS feed currently unavailable.'}
              </div>
              <p className="text-xs text-[#FFFFFF] mt-2 line-clamp-2">
                {leadNews
                  ? leadNews.summary
                  : 'Visit the Global News section to retry public feeds or browse our original Knowledge Hub articles.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-[#FFFFFF] tabular-nums">
                {leadNews ? formatTimestamp(leadNews.publishedAt) : formatTimestamp(snapshot.generatedAt)}
              </span>
              <Link to="/news" className="font-semibold text-[#22C55E] hover:underline">
                View All News
              </Link>
            </div>
          </div>
          </div>
        </FadeInSection>
      </section>
      ),
      localWeather: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">
                Local Weather · {selectedCity.name}
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] transition-colors disabled:opacity-60"
              >
                <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{detectingLocation ? 'Locating...' : 'Auto-Detect Location'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-zinc-900 border border-zinc-700 text-[#FFFFFF] hover:border-[#22C55E] transition-colors"
              >
                Change City
              </button>
              <Link to="/weather" className="text-xs font-semibold text-[#22C55E] hover:underline ml-1">
                Full 7-Day Forecast
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs text-[#3B82F6] font-semibold">
                {selectedCity.name}, {selectedCity.country}
                {selectedCity.isAutoDetected ? ' · Auto-Detected' : ''}
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-bold font-mono tabular-nums text-[#22C55E]">
                  {snapshot.weather?.current ? `${Math.round(snapshot.weather.current.temperature)}°C` : '--'}
                </span>
                <span className="text-sm text-[#FFFFFF]">
                  {snapshot.weather?.current?.condition ?? 'Fetching local atmospheric feed...'}
                </span>
              </div>
              <div className="text-xs text-[#FFFFFF]">
                {snapshot.weather?.stationNote ??
                  'Coordinates resolved via Open-Meteo nearest atmospheric forecast grid.'}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-[#FFFFFF]">Feels Like</div>
                <div className="text-base font-mono font-semibold text-[#FFFFFF] mt-1 tabular-nums">
                  {snapshot.weather?.current ? `${Math.round(snapshot.weather.current.apparentTemperature)}°C` : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-[#FFFFFF]">Rain Chance</div>
                <div className="text-base font-mono font-semibold text-[#FFFFFF] mt-1 tabular-nums">
                  {snapshot.weather?.current?.precipitationProb !== null &&
                  snapshot.weather?.current?.precipitationProb !== undefined
                    ? `${snapshot.weather.current.precipitationProb}%`
                    : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-[#FFFFFF] flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
                  <span>Wind</span>
                </div>
                <div className="text-base font-mono font-semibold text-[#FFFFFF] mt-1 tabular-nums">
                  {snapshot.weather?.current
                    ? `${Math.round(snapshot.weather.current.windSpeed)} km/h ${formatWindDirection(snapshot.weather.current.windDirection)}`
                    : '--'}
                </div>
              </div>
              <div className="rounded-lg bg-black/50 border border-zinc-800 p-3">
                <div className="text-[#FFFFFF]">Humidity / UV</div>
                <div className="text-base font-mono font-semibold text-[#FFFFFF] mt-1 tabular-nums">
                  {snapshot.weather?.current
                    ? `${snapshot.weather.current.humidity}% · UV ${snapshot.weather.current.uvIndex ?? '--'}`
                    : '--'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      ),
      stockMarkets: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">International Stock Markets</h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              PSX KSE-100, US, European, and Asian equity benchmarks with exchange timezone notes.
            </p>
          </div>
          <Link to="/markets#indices" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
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
                <div className="text-sm font-bold text-[#3B82F6] truncate">{idx.name}</div>
                <div className="text-xs text-[#FFFFFF] mt-0.5 truncate">
                  {idx.exchangeTimezone || idx.marketState} · {formatDataModeLabel(idx.dataMode)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-base font-bold font-mono tabular-nums text-[#FFFFFF]">
                  {idx.price !== null ? formatNumber(idx.price, 2) : 'Unavailable'}
                </div>
                <div
                  className={`text-xs font-mono font-semibold tabular-nums ${
                    idx.changePercent === null
                      ? 'text-[#FFFFFF]'
                      : idx.changePercent >= 0
                        ? 'text-[#22C55E]'
                        : 'text-[#EF4444]'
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
      ),
      goldSilverOil: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <FadeInSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Gold, Silver &amp; Oil Prices</h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                International spot futures alongside spot-derived Pakistan 24K/22K bullion estimates and crude oil benchmarks.
              </p>
            </div>
            <Link to="/markets" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              Bullion &amp; Energy Tables
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 p-5">
              <div className="text-xs font-semibold text-[#3B82F6] mb-2">
                {marketControls.showDerivedPakistanRates ? 'Pakistan Gold 24K (Spot Est.)' : 'Gold Bullion Benchmark'}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                {marketControls.showDerivedPakistanRates && snapshot.markets?.pakistanBullion
                  ? marketControls.bullionUnit === 'gram'
                    ? `PKR ${formatInteger(snapshot.markets.pakistanBullion.perGram24k)}`
                    : `PKR ${formatInteger(snapshot.markets.pakistanBullion.perTola24k)}`
                  : goldQuote?.price
                    ? `$${formatNumber(goldQuote.price, 2)}`
                    : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                {marketControls.showDerivedPakistanRates
                  ? `${marketControls.bullionUnit === 'gram' ? 'Per Gram' : 'Per Tola (11.664g)'} · 22K: PKR ${
                      snapshot.markets?.pakistanBullion
                        ? formatInteger(
                            marketControls.bullionUnit === 'gram'
                              ? snapshot.markets.pakistanBullion.perGram22k
                              : snapshot.markets.pakistanBullion.perTola22k,
                          )
                        : '--'
                    }`
                  : 'USD per troy oz (Global spot)'}
              </div>
            </div>

            <div className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 p-5">
              <div className="text-xs font-semibold text-[#3B82F6] mb-2">International Gold (XAU)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                {goldQuote?.price ? `$${formatNumber(goldQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1">USD per troy ounce · COMEX</div>
            </div>

            <div className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 p-5">
              <div className="text-xs font-semibold text-[#3B82F6] mb-2">International Silver (XAG)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                {silverQuote?.price ? `$${formatNumber(silverQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                PKR{' '}
                {snapshot.markets?.pakistanBullion
                  ? formatInteger(snapshot.markets.pakistanBullion.silverPerTolaPkr)
                  : '--'}{' '}
                / tola (est.)
              </div>
            </div>

            <div className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 p-5">
              <div className="text-xs font-semibold text-[#3B82F6] mb-2">Crude Oil (Brent / WTI)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                {brentQuote?.price ? `$${formatNumber(brentQuote.price, 2)}` : 'Unavailable'}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                Brent / bbl · WTI: {wtiQuote?.price ? `$${formatNumber(wtiQuote.price, 2)}` : '--'}
              </div>
            </div>
          </div>
        </FadeInSection>
      </section>
      ),
      pakistanNews: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Latest Pakistan News</h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Verified national reporting across economy, policy, education, energy, and regional cities.
            </p>
          </div>
          <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
            View Pakistan Feed
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {snapshot.pakistanNews.length > 0 ? (
            snapshot.pakistanNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
              {snapshot.loading ? 'Loading Pakistan news feed...' : 'Visit Global News to view verified Pakistan updates.'}
            </div>
          )}
        </div>
      </section>
      ),
      worldNews: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Latest World News</h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                International affairs, diplomacy, trade, and global developments from public newsrooms.
              </p>
            </div>
            <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              View World Feed
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {snapshot.worldNews.length > 0 ? (
              snapshot.worldNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
            ) : (
              <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
                {snapshot.loading ? 'Loading international news feed...' : 'Visit Global News to view verified world updates.'}
              </div>
            )}
          </div>
        </div>
      </section>
      ),
      sports: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6] flex items-center gap-2">
              <Trophy className="w-6 h-6 text-[#3B82F6]" aria-hidden="true" />
              <span>Cricket &amp; Sports Updates</span>
            </h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Live cricket scorecards from ESPNcricinfo alongside verified cricket and international sports headlines.
            </p>
          </div>
          <Link to="/sports" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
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
                  <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-1">
                    <span className={`font-semibold ${m.isLive ? 'text-[#EF4444]' : 'text-[#3B82F6]'}`}>
                      {m.isLive ? 'Live Match' : m.sport}
                    </span>
                    <span>{m.sourceName}</span>
                  </div>
                  <div className="text-sm font-bold text-[#3B82F6]">{m.title}</div>
                  <div className="text-xs text-[#FFFFFF] mt-1">{m.statusText}</div>
                </a>
              ))
            ) : (
              <div className="p-5 text-sm text-[#FFFFFF]">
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
      ),
      emergencies: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#EF4444] flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-[#EF4444]" aria-hidden="true" />
                <span>Accident &amp; Emergency Updates</span>
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Verified USGS seismic bulletins, GDACS disaster alerts, and recent safety reports—no invented casualty figures.
              </p>
            </div>
            <Link to="/emergencies" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              All Safety Bulletins
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {snapshot.emergencies.length > 0 ? (
              snapshot.emergencies.slice(0, 4).map((ev) => (
                <article key={ev.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#FFFFFF]">
                      <span className="font-semibold text-[#EF4444]">{ev.incidentType}</span>
                      <span>{ev.status}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#3B82F6] leading-snug line-clamp-2">{ev.title}</h3>
                    <p className="text-xs text-[#FFFFFF] line-clamp-2">{ev.summary}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-[#FFFFFF] truncate pr-2">{ev.sourceName}</span>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#22C55E] font-semibold hover:underline shrink-0"
                    >
                      Official Source
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
                {snapshot.loading ? 'Checking USGS & GDACS emergency feeds...' : 'Open Emergency Updates for official alert bulletins.'}
              </div>
            )}
          </div>
        </div>
      </section>
      ),
      jobs: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6] flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-[#3B82F6]" aria-hidden="true" />
              <span>Latest Job Opportunities</span>
            </h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Live remote and international roles paired with official Pakistan FPSC, PPSC, NJP, and HEC portals.
            </p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
            Browse Jobs &amp; Portals
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {snapshot.latestJobs.length > 0 ? (
            snapshot.latestJobs.slice(0, 4).map((job) => (
              <article key={job.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#FFFFFF]">
                    <span className="font-semibold text-[#3B82F6]">{job.category}</span>
                    <span>{job.employmentType}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#3B82F6] leading-snug line-clamp-2">{job.title}</h3>
                  <div className="text-xs text-[#FFFFFF] truncate">{job.company} · {job.country}</div>
                  <div className="text-xs text-[#22C55E] truncate">{job.salary}</div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-[#FFFFFF]">{job.sourceName}</span>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#22C55E] font-semibold hover:underline"
                  >
                    Apply
                  </a>
                </div>
              </article>
            ))
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
              {snapshot.loading ? 'Fetching verified job boards...' : 'Visit Jobs & Career Opportunities to browse active openings and official portals.'}
            </div>
          )}
        </div>
      </section>
      ),
      techAi: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Technology &amp; AI News</h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Software, semiconductors, artificial intelligence research, and digital infrastructure updates.
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <Link to="/technology" className="text-[#FFFFFF] hover:text-[#22C55E] transition-colors">
                Tech Guides
              </Link>
              <Link to="/news" className="text-[#22C55E] hover:underline">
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
      ),
      entertainment: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Celebrity &amp; Entertainment News</h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Verified film, television, and cultural journalism alongside clearly labeled editorial career profiles.
            </p>
          </div>
          <Link to="/entertainment" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
            Entertainment Hub
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {snapshot.entertainmentNews.length > 0 ? (
            snapshot.entertainmentNews.slice(0, 4).map((item) => <NewsCard key={item.id} item={item} />)
          ) : (
            <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-[#FFFFFF]">
              {snapshot.loading ? 'Loading entertainment feed...' : 'Visit Entertainment Hub for verified cultural stories and editorial career profiles.'}
            </div>
          )}
        </div>
      </section>
      ),
      companies: (
      <section className="bg-zinc-950 border-y border-zinc-800 py-10">
        <FadeInSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">Company Reviews &amp; Profiles</h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Fact-checked business overviews, product lines, strengths, and limitations across global and Pakistani firms.
              </p>
            </div>
            <Link to="/companies" className="text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0">
              All {COMPANY_PROFILES.length} Companies
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMPANY_PROFILES.slice(0, 4).map((c) => (
              <StaggerItem key={c.slug} className="h-full">
                <Link
                  to="/companies"
                  className="interactive-lift h-full rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-[#22C55E]/60 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#FFFFFF]">
                      <span className="font-mono font-bold text-[#3B82F6]">{c.shortMark}</span>
                      <span>{c.industry}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#3B82F6]">{c.name}</h3>
                    <p className="text-xs text-[#FFFFFF] line-clamp-3 leading-relaxed">{c.overview}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-[#FFFFFF]">
                    <span>{c.country}</span>
                    <span className="text-[#22C55E] font-semibold">Read Profile</span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </FadeInSection>
      </section>
      ),
      articles: (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#22C55E]">Featured Articles</h2>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Original analysis across international markets, cricket strategy, AI, careers, and global news.
            </p>
          </div>
          <Link
            to="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:underline whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>View All {mergedArticles.length} Articles</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mergedArticles.slice(0, 6).map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>
      ),
      exploreCategories: (
      <section id="explore-categories" className="bg-zinc-950 border-t border-zinc-800 py-12">
        <FadeInSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#22C55E] flex items-center gap-2">
                <Compass className="w-6 h-6 text-[#22C55E]" aria-hidden="true" />
                <span>Explore All Categories</span>
              </h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Every dedicated hub on Daily Life Helper—built for clear facts, verified updates, and daily utility.
              </p>
            </div>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPLORE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <StaggerItem key={cat.to} className="h-full">
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="group h-full rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col hover:border-[#22C55E]/60 transition-colors"
                  >
                    <div className="aspect-[16/10] bg-zinc-950 overflow-hidden relative">
                      <ImageWithFallback
                        src={cat.image}
                        alt={cat.imageAlt}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-[#3B82F6] font-bold text-base mb-1.5">
                          <Icon className="w-4 h-4 text-[#3B82F6] shrink-0" aria-hidden="true" />
                          <h3>{cat.title}</h3>
                        </div>
                        <p className="text-xs text-[#FFFFFF] leading-relaxed">{cat.desc}</p>
                      </div>
                      <Link
                        to={cat.to}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:underline"
                      >
                        <span>Open Hub</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-150" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </FadeInSection>
      </section>
      ),
      })}

      <CitySelectorModal isOpen={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </>
  );
}
