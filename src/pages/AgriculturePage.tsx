import { useEffect, useState } from 'react';
import { CloudRain, ExternalLink, Sprout, Wheat } from 'lucide-react';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { MarketsResponse, NewsItem, ProduceMarketResponse, WeatherResponse } from '../types';
import { formatNumber, formatTimestamp } from '../utils/formatters';

export function AgriculturePage() {
  const { selectedCity } = useCity();
  const { recordView } = usePersonalStore();
  const [mandiCity, setMandiCity] = useState('Lahore');
  const [produce, setProduce] = useState<ProduceMarketResponse | null>(null);
  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [agriNews, setAgriNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordView({ title: 'Agriculture & Food Intelligence', path: '/agriculture', category: 'Agriculture' });
    Promise.all([
      fetch('/api/markets').then((r) => r.json()),
      fetch(`/api/weather?city=${encodeURIComponent(selectedCity.name)}&lat=${selectedCity.lat}&lon=${selectedCity.lon}`).then((r) => r.json()),
      fetch('/api/news?category=Agriculture').then((r) => r.json()),
    ])
      .then(([m, w, n]) => {
        setMarkets(m);
        setWeather(w);
        if (Array.isArray(n.items)) setAgriNews(n.items.slice(0, 4));
      })
      .catch(() => {});
  }, [recordView, selectedCity.name, selectedCity.lat, selectedCity.lon]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/markets/produce?country=Pakistan&city=${encodeURIComponent(mandiCity)}`)
      .then((r) => r.json())
      .then(setProduce)
      .catch(() => setProduce(null))
      .finally(() => setLoading(false));
  }, [mandiCity]);

  const globalCrops = (markets?.quotes ?? []).filter((q) => q.category === 'commodity' || q.category === 'food_commodity');
  const cities = produce?.availablePakistanCities?.length
    ? produce.availablePakistanCities
    : ['Lahore', 'Faisalabad', 'Multan', 'Rawalpindi', 'Gujranwala', 'Sialkot'];

  return (
    <>
      <SeoHead
        title="Agriculture & Food Intelligence – Crop, Mandi & Agri Weather | Daily Life Helper"
        description="Track Pakistan AMIS Punjab city-wise wholesale crop, vegetable & fruit prices alongside CBOT Wheat, Rice, Corn, Cotton & Sugar futures, plus agricultural weather."
        path="/agriculture"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Agriculture &amp; Food Intelligence
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Sprout className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Wholesale Mandis, Global Crop Futures &amp; Agri Weather</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
              Sources: {produce?.sourceSummary || 'AMIS Punjab Govt Wholesale Portal + CBOT/ICE Commodities'} · {formatTimestamp(produce?.lastUpdated)}
            </p>
          </div>

          <select
            value={mandiCity}
            onChange={(e) => setMandiCity(e.target.value)}
            aria-label="Select Pakistan Mandi City"
            className="px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white bg-white dark:bg-zinc-900 rounded-lg border border-slate-300 dark:border-zinc-700"
          >
            {cities.map((c) => <option key={c} value={c}>Punjab Mandi: {c}</option>)}
          </select>
        </div>

        {/* Agri Weather Bar */}
        {weather?.current && (
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <CloudRain className="w-4 h-4 text-emerald-500" />
              <span>Field Weather · {weather.city.name}, {weather.city.country}</span>
            </div>
            <div className="flex flex-wrap gap-5 font-mono tabular-nums text-slate-600 dark:text-zinc-300">
              <span>Temp: {Math.round(weather.current.temperature)}°C</span>
              <span>Humidity: {weather.current.humidity}%</span>
              <span>Wind: {weather.current.windSpeed} km/h</span>
              <span>Rain Chance: {weather.current.precipitationProb ?? '--'}%</span>
            </div>
          </div>
        )}

        {/* Wholesale Vegetables, Fruits & Crops */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            {mandiCity} Official Wholesale Mandi Rates (AMIS Punjab)
          </h2>
          {loading ? (
            <div className="text-xs text-slate-500 dark:text-zinc-400">Loading official AMIS mandi tables...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...(produce?.crops ?? []), ...(produce?.vegetables ?? []), ...(produce?.fruits ?? [])].map((item) => (
                <div key={`${item.group}-${item.id}`} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 capitalize">{item.group}</span>
                    <span className="text-slate-500 dark:text-zinc-500">{item.dateLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {item.fqpPrice !== null ? `PKR ${formatNumber(item.fqpPrice, 0)}` : 'Unavailable'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                    {item.unit} {item.perKgEstimate ? `· ~PKR ${formatNumber(item.perKgEstimate, 1)}/kg` : ''}
                  </div>
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline">
                    <span>AMIS Record</span> <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Global Agricultural & Food Futures */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wheat className="w-5 h-5 text-emerald-500" />
            <span>International Crop &amp; Food Commodity Benchmarks</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {globalCrops.map((q) => (
              <div key={q.symbol} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 space-y-1">
                <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">{q.symbol}</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{q.name}</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {q.price !== null ? formatNumber(q.price, 2) : 'Unavailable'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">{q.unit}</div>
              </div>
            ))}
          </div>
        </section>

        {agriNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Agriculture &amp; Food Security News</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {agriNews.map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
