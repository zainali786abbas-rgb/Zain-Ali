import { FormEvent, useEffect, useState } from 'react';
import {
  CloudSun,
  Compass,
  DollarSign,
  ExternalLink,
  Globe,
  Plane,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArticleCard } from '../components/cards/ArticleCard';
import { GuideCard } from '../components/cards/GuideCard';
import { NewsCard } from '../components/cards/NewsCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { OpenStreetMapEmbed } from '../components/OpenStreetMapEmbed';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import { TRAVEL_GUIDES } from '../data/guides';
import type { NewsItem, TravelDestinationResponse } from '../types';
import { formatTimestamp } from '../utils/formatters';

const FEATURED_DESTINATIONS = [
  'Dubai',
  'London',
  'Istanbul',
  'Riyadh',
  'Singapore',
  'Tokyo',
  'Kuala Lumpur',
  'Skardu',
  'Islamabad',
  'Lahore',
];

export function TravelExplorerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDest = searchParams.get('dest') || 'Dubai';

  const [queryInput, setQueryInput] = useState(initialDest);
  const [destData, setDestData] = useState<TravelDestinationResponse | null>(null);
  const [loadingDest, setLoadingDest] = useState(true);

  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);

  const loadDestination = async (name: string) => {
    const clean = name.trim() || 'Dubai';
    setLoadingDest(true);
    try {
      const res = await fetch(`/api/travel/destination?name=${encodeURIComponent(clean)}`);
      const json = (await res.json()) as TravelDestinationResponse;
      setDestData(json);
    } catch {
      setDestData({
        query: clean,
        destination: null,
        summary: null,
        guideSourceName: 'Wikivoyage / Open-Meteo',
        guideUrl: 'https://en.wikivoyage.org/',
        currency: null,
        weather: null,
        iataVisaUrl: 'https://www.iatatravelcentre.com/',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: 'Unable to contact destination data services.',
      });
    } finally {
      setLoadingDest(false);
    }
  };

  useEffect(() => {
    void loadDestination(initialDest);
  }, [initialDest]);

  useEffect(() => {
    fetch('/api/news?category=Health%20%26%20Lifestyle')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items)) {
          setRelatedNews(d.items.slice(0, 3));
        }
      })
      .catch(() => setRelatedNews([]));
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = queryInput.trim() || 'Dubai';
    setSearchParams({ dest: target });
    void loadDestination(target);
  };

  const selectQuickDestination = (city: string) => {
    setQueryInput(city);
    setSearchParams({ dest: city });
    void loadDestination(city);
  };

  const subcategories = ['All', ...Array.from(new Set(TRAVEL_GUIDES.map((g) => g.subcategory)))];
  const filteredGuides =
    selectedSub === 'All'
      ? TRAVEL_GUIDES
      : TRAVEL_GUIDES.filter((g) => g.subcategory === selectedSub);

  const relatedArticles = ARTICLES.filter(
    (a) => a.category === 'Travel & Lifestyle' || a.category === 'Weather & Earth',
  );

  const dest = destData?.destination;

  return (
    <>
      <SeoHead
        title="Travel Explorer, Destination Maps & Everyday Lifestyle – Daily Life Helper"
        description="Search global cities and travel destinations with live weather, currency exchange rates, Wikivoyage travel briefings, OpenStreetMap interactive maps, official IATA visa rules, and lifestyle guides."
        path="/travel"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="text-xs font-semibold text-[#3B82F6] flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <span>Interactive Travel &amp; Lifestyle Explorer</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              Travel Destinations, Live Maps &amp; Everyday Lifestyle
            </h1>
            <p className="text-base text-[#FFFFFF] leading-relaxed max-w-2xl">
              Look up any destination city worldwide for live local weather, currency exchange rates, Wikivoyage traveler briefings, interactive OpenStreetMap navigation, official visa portals, and daily lifestyle guides.
            </p>
            <p className="text-xs text-[#EF4444] bg-zinc-950 border border-[#EF4444]/40 rounded-lg p-3 font-medium">
              Entry and visa regulations change regularly. Always confirm final rules using the official IATA Travel Centre or destination embassy source before booking flights.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/flights"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                <Plane className="w-4 h-4" aria-hidden="true" />
                <span>Live Flight Radar</span>
              </Link>
              <Link
                to="/world-explorer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>World Country Profiles</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-zinc-950">
            <ImageWithFallback
              src="/src/assets/images/category_weather_earth_1795780654801.jpg"
              alt="Coastal mountain range and clouds at dawn"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Interactive Destination Search & Live Briefing */}
        <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#3B82F6] mb-1">
                Live Destination Search &amp; OpenStreetMap Explorer
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
                Explore Any City Worldwide
              </h2>
              <p className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                Powered by Open-Meteo Geocoding + Weather, Wikivoyage/Wikipedia REST, ExchangeRate-API &amp; OpenStreetMap
                {destData?.lastUpdated ? ` · Synced ${formatTimestamp(destData.lastUpdated)}` : ''}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Search destination (e.g. Dubai, Tokyo, Skardu)..."
                  aria-label="Search travel destination"
                  className="w-full pl-9 pr-3 py-2 text-xs text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>
              <button
                type="submit"
                disabled={loadingDest}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDest ? 'animate-spin' : ''}`} />
                <span>Explore Destination</span>
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FEATURED_DESTINATIONS.map((city) => {
              const active = dest?.name.toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => selectQuickDestination(city)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                      : 'bg-zinc-950 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          {loadingDest ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 h-72 rounded-xl bg-zinc-950 border border-zinc-800 animate-pulse" />
              <div className="lg:col-span-6 h-72 rounded-xl bg-zinc-950 border border-zinc-800 animate-pulse" />
            </div>
          ) : !dest ? (
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-6 text-sm text-[#EF4444]">
              {destData?.error || 'Destination lookup unavailable.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#3B82F6]">
                        {dest.region ? `${dest.region}, ` : ''}{dest.country} ({dest.countryCode || 'INTL'})
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-[#22C55E] mt-0.5">{dest.name}</h3>
                      <div className="text-[11px] font-mono text-[#FFFFFF] mt-1">
                        Timezone: {dest.timezone}
                        {dest.population ? ` · Pop: ${dest.population.toLocaleString('en-US')}` : ''}
                      </div>
                    </div>
                    {destData?.thumbnailUrl && (
                      <img
                        src={destData.thumbnailUrl}
                        alt={dest.name}
                        className="w-20 h-16 object-cover rounded-lg border border-zinc-800 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>

                  {destData?.summary ? (
                    <p className="text-sm text-[#FFFFFF] leading-relaxed">{destData.summary}</p>
                  ) : (
                    <p className="text-xs text-[#FFFFFF]">
                      Coordinates, local weather, and currency rate retrieved live; click below to open the full Wikivoyage travel guide.
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-[#3B82F6]">
                        <CloudSun className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
                        <span>Live Local Weather</span>
                      </div>
                      {destData?.weather ? (
                        <>
                          <div className="font-mono text-base font-bold text-[#22C55E] tabular-nums">
                            {Math.round(destData.weather.temperature)}°C · {destData.weather.condition}
                          </div>
                          <div className="text-[#FFFFFF]">
                            Humidity {destData.weather.humidity}% · Wind {destData.weather.windSpeed} km/h
                          </div>
                        </>
                      ) : (
                        <div className="text-[#FFFFFF]">Weather feed unavailable</div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-[#3B82F6]">
                        <DollarSign className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
                        <span>Local Currency FX</span>
                      </div>
                      {destData?.currency ? (
                        <>
                          <div className="font-mono text-base font-bold text-[#22C55E] tabular-nums">
                            {destData.currency.perUsd !== null
                              ? `1 USD = ${destData.currency.perUsd} ${destData.currency.code}`
                              : destData.currency.code}
                          </div>
                          <div className="text-[#FFFFFF] tabular-nums">
                            {destData.currency.pkrPerUnit !== null
                              ? `1 ${destData.currency.code} = ${destData.currency.pkrPerUnit} PKR`
                              : destData.currency.name}
                          </div>
                        </>
                      ) : (
                        <div className="text-[#FFFFFF]">Check Currency Tool for cross-rates</div>
                      )}
                    </div>
                  </div>

                  {destData?.weather && destData.weather.daily.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {destData.weather.daily.map((d) => (
                        <div key={d.date} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-center">
                          <div className="font-mono text-[11px] text-[#3B82F6]">{d.date.slice(5)}</div>
                          <div className="font-mono font-bold text-[#FFFFFF] tabular-nums mt-0.5">
                            {Math.round(d.tempMax)}° / {Math.round(d.tempMin)}°
                          </div>
                          <div className="text-[11px] text-[#FFFFFF] truncate">{d.condition}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-1 text-xs">
                    <a
                      href={destData.guideUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] font-semibold text-[#FFFFFF]"
                    >
                      <span>{destData.guideSourceName}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={destData.iataVisaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-[#22C55E] font-semibold text-[#FFFFFF]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                      <span>Verify Visa Rules (IATA)</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <Link
                      to={`/weather?city=${encodeURIComponent(dest.name)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-[#22C55E] font-semibold text-[#3B82F6]"
                    >
                      <span>Full 7-Day Forecast</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <OpenStreetMapEmbed
                  lat={dest.lat}
                  lon={dest.lon}
                  label={`${dest.name}, ${dest.country}`}
                  zoom={11}
                  heightClass="h-80 sm:h-96"
                />
                <p className="text-[11px] text-[#FFFFFF]">
                  Interactive street map powered by OpenStreetMap contributors. Live hotel booking prices and airline seat inventory require external GDS/OTA feeds and are never simulated.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Preserved #lifestyle section: Travel & Lifestyle Practical Guides */}
        <section id="lifestyle" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Travel &amp; Everyday Lifestyle Guides
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSub(sub)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    selectedSub === sub
                      ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                      : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        </section>

        {/* Preserved In-Depth Articles */}
        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">In-Depth Articles</h2>
            <Link to="/articles" className="text-sm font-semibold text-[#22C55E] hover:underline">
              View All Articles
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedArticles.map((art) => (
              <ArticleCard key={art.slug} article={art} />
            ))}
          </div>
        </section>

        {/* Preserved Recent Lifestyle News */}
        {relatedNews.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#EF4444]">
                Recent Health &amp; Lifestyle Headlines
              </h2>
              <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline">
                All News
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
