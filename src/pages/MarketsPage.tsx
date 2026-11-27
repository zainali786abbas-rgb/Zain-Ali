import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CurrencyConverterWidget } from '../components/CurrencyConverterWidget';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProduceMarketPanel } from '../components/ProduceMarketPanel';
import { SeoHead } from '../components/SeoHead';
import { SparklineChart } from '../components/SparklineChart';
import { NewsCard } from '../components/cards/NewsCard';
import {
  MARKET_CATEGORIES,
  MARKET_REGIONS,
  type MarketRegionFilter,
} from '../data/marketCategories';
import type { CurrencyResponse, MarketQuote, MarketsResponse, NewsItem } from '../types';
import {
  formatDataModeLabel,
  formatInteger,
  formatNumber,
  formatTimestamp,
} from '../utils/formatters';
import { getCategoryCardSummary } from '../utils/marketHelpers';

const NEWS_TOPIC_FILTERS: Array<{ id: string; label: string; keywords: string[] }> = [
  { id: 'all', label: 'All Market News', keywords: [] },
  { id: 'gold', label: 'Gold & Silver', keywords: ['gold', 'silver', 'bullion', 'precious'] },
  { id: 'oil', label: 'Oil & Energy', keywords: ['oil', 'crude', 'brent', 'opec', 'gas', 'fuel', 'energy', 'petrol'] },
  { id: 'stocks', label: 'Stock Markets', keywords: ['stock', 'share', 'psx', 'nasdaq', 'dow', 's&p', 'ftse', 'market'] },
  { id: 'fx', label: 'Currencies', keywords: ['currency', 'dollar', 'rupee', 'pkr', 'euro', 'pound', 'rate', 'fx', 'sbp', 'fed'] },
  { id: 'agri', label: 'Agriculture & Vegetables', keywords: ['wheat', 'rice', 'crop', 'food', 'sugar', 'agriculture', 'vegetable', 'fruit'] },
  { id: 'crypto', label: 'Cryptocurrency', keywords: ['bitcoin', 'crypto', 'ethereum', 'btc', 'blockchain'] },
  { id: 'macro', label: 'Global Economy', keywords: ['economy', 'inflation', 'gdp', 'imf', 'trade', 'bank', 'tariff'] },
];

function QuoteCard({ quote }: { quote: MarketQuote }) {
  const isPositive = (quote.change ?? 0) >= 0;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span className="font-mono text-emerald-400">{quote.symbol}</span>
          <span>{formatDataModeLabel(quote.dataMode)}</span>
        </div>
        <h3 className="text-base font-semibold text-white">{quote.name}</h3>
        <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
          <span className="text-2xl font-bold font-mono tabular-nums text-white">
            {quote.price !== null ? `${quote.currency} ${formatNumber(quote.price, 2)}` : 'Data temporarily unavailable'}
          </span>
          {quote.change !== null && quote.changePercent !== null && (
            <span
              className={`text-xs font-mono font-semibold tabular-nums inline-flex items-center gap-1 ${
                isPositive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isPositive ? '+' : ''}
              {formatNumber(quote.change, 2)} ({isPositive ? '+' : ''}
              {formatNumber(quote.changePercent, 2)}%)
            </span>
          )}
        </div>
        <div className="text-xs text-zinc-400 mt-1">
          Unit: {quote.unit} · Status: {quote.marketState}
        </div>
        {(quote.exchangeTimezone || quote.tradingHoursNote) && (
          <div className="text-[11px] text-zinc-500 mt-0.5">
            {quote.exchangeTimezone}
            {quote.tradingHoursNote ? ` · ${quote.tradingHoursNote}` : ''}
          </div>
        )}
      </div>

      {quote.history.length > 1 ? (
        <SparklineChart
          data={quote.history.map((h) => ({ label: h.date, value: h.close }))}
          height={90}
        />
      ) : (
        <div className="text-xs text-zinc-400 bg-zinc-950 rounded-lg p-3 border border-zinc-800">
          {quote.note || 'Historical series unavailable.'}
        </div>
      )}

      <div className="text-[11px] text-zinc-500 border-t border-zinc-800 pt-2 flex justify-between gap-2">
        <span className="truncate">{quote.sourceName}</span>
        <span className="tabular-nums shrink-0">{formatTimestamp(quote.lastUpdated)}</span>
      </div>
    </div>
  );
}

export function MarketsPage() {
  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [currency, setCurrency] = useState<CurrencyResponse | null>(null);
  const [marketNews, setMarketNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState<MarketRegionFilter>('Global Markets');
  const [searchQuery, setSearchQuery] = useState('');
  const [newsTopic, setNewsTopic] = useState('all');
  const [activeTab, setActiveTab] = useState<
    'all' | 'indices' | 'gold' | 'produce' | 'energy' | 'commodities' | 'bonds' | 'crypto'
  >('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, cRes, finRes, allRes] = await Promise.all([
        fetch('/api/markets'),
        fetch('/api/currency?base=USD'),
        fetch('/api/news?category=Financial'),
        fetch('/api/news?category=All'),
      ]);
      setMarkets((await mRes.json()) as MarketsResponse);
      setCurrency((await cRes.json()) as CurrencyResponse);

      const finJson = (await finRes.json()) as { items?: NewsItem[] };
      const allJson = (await allRes.json()) as { items?: NewsItem[] };
      const combined = [
        ...(Array.isArray(finJson.items) ? finJson.items : []),
        ...(Array.isArray(allJson.items) ? allJson.items : []),
      ];
      const seen = new Set<string>();
      const deduped: NewsItem[] = [];
      for (const item of combined) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          deduped.push(item);
        }
      }
      setMarketNews(deduped);
    } catch {
      // Handled via null/unavailable UI states
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MARKET_CATEGORIES.filter((cat) => {
      const matchesRegion =
        regionFilter === 'Global Markets' || cat.regions.includes(regionFilter);
      if (!matchesRegion) return false;
      if (!q) return true;
      const hay = `${cat.name} ${cat.shortTitle} ${cat.tagline} ${cat.keywords.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [regionFilter, searchQuery]);

  const filteredNews = useMemo(() => {
    if (newsTopic === 'all') {
      const fin = marketNews.filter((n) =>
        ['Financial', 'Business', 'Economy', 'Pakistan', 'World'].includes(n.category),
      );
      return fin.slice(0, 6);
    }
    const topicObj = NEWS_TOPIC_FILTERS.find((t) => t.id === newsTopic);
    const kws = topicObj?.keywords ?? [];
    const matched = marketNews.filter((n) => {
      const hay = `${n.title} ${n.summary} ${n.category}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    });
    return matched.slice(0, 6);
  }, [marketNews, newsTopic]);

  const preciousMetals = markets?.quotes.filter((q) => q.category === 'precious_metal') ?? [];
  const energy = markets?.quotes.filter((q) => q.category === 'energy' || q.category === 'fuel') ?? [];
  const industrialMetals = markets?.quotes.filter((q) => q.category === 'industrial_metal') ?? [];
  const foodCommodities = markets?.quotes.filter((q) => q.category === 'food_commodity') ?? [];
  const agriCommodities = markets?.quotes.filter((q) => q.category === 'commodity') ?? [];
  const bonds = markets?.quotes.filter((q) => q.category === 'bond') ?? [];
  const indices = markets?.quotes.filter((q) => q.category === 'index') ?? [];
  const crypto = markets?.quotes.filter((q) => q.category === 'crypto') ?? [];

  const bullion = markets?.pakistanBullion;
  const pkr = currency?.rates?.['PKR'];
  const gbp = currency?.rates?.['GBP'];
  const eur = currency?.rates?.['EUR'];
  const aed = currency?.rates?.['AED'];
  const sar = currency?.rates?.['SAR'];

  const crossRate = (fromRate?: number, toRate?: number) => {
    if (!fromRate || !toRate) return null;
    return toRate / fromRate;
  };

  const fxPairs = [
    { label: 'USD to PKR', rate: pkr, unit: 'PKR' },
    { label: 'GBP to PKR', rate: crossRate(gbp, pkr), unit: 'PKR' },
    { label: 'EUR to PKR', rate: crossRate(eur, pkr), unit: 'PKR' },
    { label: 'AED to PKR', rate: crossRate(aed, pkr), unit: 'PKR' },
    { label: 'SAR to PKR', rate: crossRate(sar, pkr), unit: 'PKR' },
    { label: 'USD to GBP', rate: gbp, unit: 'GBP' },
    { label: 'USD to EUR', rate: eur, unit: 'EUR' },
  ];

  return (
    <>
      <SeoHead
        title="Global Financial Markets, Bullion, Produce, Fuel, Bonds & Crypto – Daily Life Helper"
        description="Explore 15 live global and Pakistan market categories: Gold, Silver, Crude Oil, Natural Gas, Vegetables, Fruits, Stock Exchanges, Forex, Crypto, Agriculture, Petrol & Diesel, Industrial Metals, Food Commodities, Bonds, and Global Indices."
        path="/markets"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Page Header + Search & Region Controls */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold text-emerald-400 mb-1">
                Global Financial &amp; Commodity Information Portal
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                Global Markets: 15 Live Sectors &amp; Benchmarks
              </h1>
              <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                Verified feeds across Gold &amp; Silver, Crude Oil, Natural Gas, Wholesale Vegetables &amp; Fruits, Stock Exchanges, Forex, Crypto, Crops, Petrol &amp; Diesel, Industrial Metals, Food Commodities, Government Bonds, and Global Indices. Informational data only—never simulated.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void loadData();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-zinc-900 border border-zinc-700 hover:border-emerald-500 rounded-lg transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh All Markets</span>
            </button>
          </div>

          {/* Search Bar & Region Filters */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search gold, silver, oil, tomato, apple, PSX, NASDAQ, USD, bitcoin, petrol, copper, wheat, bonds..."
                  aria-label="Search market categories"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-white bg-zinc-950 border border-zinc-700 rounded-lg placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="text-xs text-zinc-400 tabular-nums shrink-0">
                Showing <span className="font-semibold text-white">{filteredCategories.length}</span> of{' '}
                {MARKET_CATEGORIES.length} market categories
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {MARKET_REGIONS.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    regionFilter === reg
                      ? 'bg-emerald-400 text-zinc-950 border-emerald-400'
                      : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-emerald-500'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 15 MARKET CATEGORIES GRID */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                All Market Categories
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Select any market category to open its full historical chart (1D–1Y), city/regional breakdowns, price drivers, and news.
              </p>
            </div>
            <span className="text-xs text-zinc-500 tabular-nums hidden sm:inline">
              Updated: {formatTimestamp(markets?.lastUpdated)}
            </span>
          </div>

          {filteredCategories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map((cat) => {
                const s = getCategoryCardSummary(cat, markets, currency, regionFilter);
                const hasPct = s.changePercent !== null;
                const isPos = (s.changePercent ?? 0) >= 0;

                return (
                  <article
                    key={cat.slug}
                    className="group rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-emerald-500/60 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <Link to={`/markets/${cat.slug}`} className="block aspect-[4/3] bg-zinc-950 overflow-hidden relative">
                        <ImageWithFallback
                          src={cat.poster}
                          alt={cat.posterAlt}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                      </Link>

                      <div className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                          <span className="font-semibold text-emerald-400">{cat.shortTitle}</span>
                          <span>{s.statusLabel}</span>
                        </div>

                        <h3 className="text-xl font-serif font-bold text-white leading-snug">
                          <Link
                            to={`/markets/${cat.slug}`}
                            className="hover:text-emerald-400 transition-colors"
                          >
                            {cat.name}
                          </Link>
                        </h3>

                        <div className="pt-1 flex items-baseline justify-between gap-2 flex-wrap">
                          <span className="text-2xl font-bold font-mono tabular-nums text-white">
                            {loading && !markets ? 'Loading...' : s.latestPriceText}
                          </span>
                          {hasPct && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-mono font-semibold tabular-nums ${
                                isPos ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {isPos ? (
                                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              {isPos ? '+' : ''}
                              {formatNumber(s.changePercent as number, 2)}%
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-zinc-300">{s.currencyUnitText}</div>
                        <div className="text-xs text-zinc-500 tabular-nums">
                          Previous Close / Ref: {s.previousCloseText}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-zinc-950/60 border-t border-zinc-800 flex items-center justify-between gap-3">
                      <div className="min-w-0 text-[11px] text-zinc-500">
                        <div className="truncate">{s.sourceName}</div>
                        <div className="tabular-nums">{formatTimestamp(s.lastUpdated)}</div>
                      </div>
                      <Link
                        to={`/markets/${cat.slug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-3">
              <div className="text-base font-semibold text-white">
                No market categories match &ldquo;{searchQuery}&rdquo; in {regionFilter}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRegionFilter('Global Markets');
                }}
                className="px-4 py-2 text-xs font-semibold bg-emerald-400 text-zinc-950 rounded-lg hover:bg-emerald-300 transition-colors"
              >
                Reset Search &amp; Region Filters
              </button>
            </div>
          )}
        </section>

        {/* Detailed Live Data Workbench Tabs */}
        <section className="space-y-8 pt-4 border-t border-zinc-800">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-900 border border-zinc-800 rounded-lg w-fit">
            {[
              { id: 'all', label: 'All Live Tables' },
              { id: 'indices', label: 'Stocks & Indices' },
              { id: 'gold', label: 'Gold & Silver' },
              { id: 'produce', label: 'Vegetables & Fruits' },
              { id: 'energy', label: 'Oil, Gas & Fuel' },
              { id: 'commodities', label: 'Metals, Crops & Food' },
              { id: 'bonds', label: 'Bonds & Treasury' },
              { id: 'crypto', label: 'Cryptocurrency' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-emerald-400 text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(activeTab === 'all' || activeTab === 'indices') && (
            <section id="indices" className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Stock Markets &amp; Global Indices
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  PSX KSE-100, S&amp;P 500, Dow Jones, NASDAQ, FTSE 100, DAX, Nikkei 225, Hang Seng, and Shanghai Composite with exchange timezones.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {indices.map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'gold') && (
            <section id="bullion" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold text-white">
                  Gold &amp; Silver Prices (International &amp; Pakistan)
                </h2>
                <span className="text-xs text-zinc-400">
                  {bullion ? 'Spot-Derived PKR Equivalent (XAU/XAG × Live USD/PKR)' : 'International Bullion'}
                </span>
              </div>

              {bullion && (
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
                  <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-emerald-400">
                        Pakistan Spot-Derived Gold (24K–18K) &amp; Silver (Gram, Oz, Tola, Kg)
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Gold ${formatNumber(bullion.xauUsdUsed, 2)}/oz · Silver ${formatNumber(bullion.xagUsdUsed, 2)}/oz · USD/PKR {formatNumber(bullion.usdToPkrUsed, 2)}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      Updated: {formatTimestamp(bullion.lastUpdated)}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-zinc-950/60 text-xs text-zinc-400 border-b border-zinc-800">
                        <tr>
                          <th className="py-3 px-6 font-semibold">Purity / Metal</th>
                          <th className="py-3 px-6 font-semibold text-right">Per Gram (PKR)</th>
                          <th className="py-3 px-6 font-semibold text-right">Per 10g / Oz (PKR)</th>
                          <th className="py-3 px-6 font-semibold text-right">Per Tola / Kg (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800 font-mono tabular-nums text-zinc-200">
                        <tr>
                          <td className="py-3 px-6 font-sans font-semibold text-white">24K Gold (Pure 999)</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram24k)}</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.per10Grams24k)} / 10g</td>
                          <td className="py-3 px-6 text-right font-bold text-emerald-400">
                            {formatInteger(bullion.perTola24k)} / tola
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-6 font-sans font-medium text-zinc-200">22K Gold (916)</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram22k)}</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram22k * 10)} / 10g</td>
                          <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola22k)} / tola</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-6 font-sans font-medium text-zinc-200">21K Gold (875)</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram21k)}</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram21k * 10)} / 10g</td>
                          <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola21k)} / tola</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-6 font-sans font-medium text-zinc-200">18K Gold (750)</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram18k)}</td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram18k * 10)} / 10g</td>
                          <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola18k)} / tola</td>
                        </tr>
                        <tr className="bg-zinc-950/40">
                          <td className="py-3 px-6 font-sans font-semibold text-white">
                            Silver (Gram, Oz, Tola &amp; Kg)
                          </td>
                          <td className="py-3 px-6 text-right">{formatInteger(bullion.silverPerGramPkr)}</td>
                          <td className="py-3 px-6 text-right text-zinc-300">
                            {formatInteger(bullion.silverPerOuncePkr)} / oz
                          </td>
                          <td className="py-3 px-6 text-right font-bold text-emerald-400">
                            {formatInteger(bullion.silverPerTolaPkr)} / tola · {formatInteger(bullion.silverPerKgPkr)} / kg
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="px-6 py-3 bg-zinc-950 border-t border-zinc-800 text-xs text-zinc-400">
                    {bullion.note}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {preciousMetals.map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'produce') && (
            <section id="produce" className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Vegetable &amp; Fruit Markets (Country &amp; City Wholesale Mandis)
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Live daily wholesale auction rates from AMIS Punjab across Lahore, Faisalabad, Rawalpindi, Multan, and other cities—clearly labeled as wholesale mandi rates.
                </p>
              </div>
              <ProduceMarketPanel mode="both" initialData={markets?.produceSnapshot} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'energy') && (
            <section id="energy" className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Crude Oil, Natural Gas &amp; Petrol / Diesel Markets
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Official Pakistan State Oil (PSO) fuel pump rates alongside Brent Crude, WTI, Henry Hub Natural Gas, RBOB Gasoline, and ULSD Diesel futures.
                </p>
              </div>

              {markets?.fuelPakistan && (
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
                  <div className="px-6 py-3.5 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-emerald-400">
                      Pakistan Domestic Fuel Rates (Pakistan State Oil · Effective {markets.fuelPakistan[0]?.effectiveDate})
                    </span>
                    <a
                      href="https://psopk.com/en/fuels/fuel-prices"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                    >
                      <span>PSO Official Page</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
                    {markets.fuelPakistan.map((f) => (
                      <div key={f.id} className="p-4 space-y-1">
                        <div className="text-xs font-medium text-zinc-300 line-clamp-1">{f.name}</div>
                        <div className="text-lg font-bold font-mono tabular-nums text-white">
                          {f.price !== null ? `${f.currency} ${formatNumber(f.price, 2)}` : 'Unavailable'}
                        </div>
                        <div className="text-[11px] text-zinc-500">{f.unit}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {energy.map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'commodities') && (
            <section id="commodities" className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Industrial Metals, Agricultural Crops &amp; Food Commodities
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Copper, Aluminum, Iron Ore, Wheat, Rough Rice, Corn, Cotton, Sugar, Soybean/Cooking Oil, Coffee, and Cocoa benchmarks.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {[...industrialMetals, ...agriCommodities, ...foodCommodities].map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'bonds') && (
            <section id="bonds" className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Bonds &amp; Government Securities
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Official U.S. Department of the Treasury daily yield curve alongside Treasury yield benchmarks.
                </p>
              </div>

              {markets?.bondsSummary && markets.bondsSummary.usTreasuryCurve.length > 0 && (
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-400">
                      U.S. Treasury Daily Par Yield Curve ({markets.bondsSummary.yieldCurveDate})
                    </span>
                    <a
                      href={markets.bondsSummary.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:underline"
                    >
                      <span>Treasury.gov</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5 font-mono tabular-nums">
                    {markets.bondsSummary.usTreasuryCurve.map((pt) => (
                      <div key={pt.maturity} className="rounded-lg bg-zinc-950 border border-zinc-800 p-2.5 text-center">
                        <div className="text-[11px] font-sans text-zinc-400">{pt.maturity}</div>
                        <div className="text-sm font-bold text-white mt-0.5">{formatNumber(pt.yieldPct, 2)}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {bonds.map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'crypto') && (
            <section id="crypto" className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Cryptocurrency Markets (24/7 Spot USD)
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Live USD spot prices and 30-day trend series for Bitcoin, Ethereum, BNB, Solana, XRP, and Cardano.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {crypto.map((q) => (
                  <QuoteCard key={q.symbol} quote={q} />
                ))}
              </div>
            </section>
          )}
        </section>

        {/* Official Reference Notices */}
        {markets?.referenceNotices && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {markets.referenceNotices.map((notice) => (
              <div key={notice.name} className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-2">
                <div className="text-xs font-semibold text-emerald-400">{notice.category}</div>
                <h3 className="text-base font-semibold text-white">{notice.name}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{notice.note}</p>
                <div className="pt-2 flex items-center justify-between text-xs text-zinc-400">
                  <span>{notice.status}</span>
                  <a
                    href={notice.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:underline"
                  >
                    <span>{notice.officialSource}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Forex & Currency Converter */}
        <section id="currency" className="space-y-6 pt-4 border-t border-zinc-800">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Forex Market &amp; Live Currency Converter
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Interbank foreign exchange rates across USD, GBP, EUR, AED, SAR, PKR, and global currencies with historical charts.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {fxPairs.map((pair) => (
              <div key={pair.label} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                <div className="text-xs font-medium text-zinc-400">{pair.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-400 mt-1">
                  {typeof pair.rate === 'number' ? formatNumber(pair.rate, pair.unit === 'PKR' ? 2 : 4) : '—'}
                </div>
                <div className="text-[11px] text-zinc-500">{pair.unit}</div>
              </div>
            ))}
          </div>

          <CurrencyConverterWidget showHistoryChart />
        </section>

        {/* Dedicated Market News & Analysis Area */}
        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Market News &amp; Economic Analysis
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Filter verified market reporting across Gold &amp; Silver, Oil &amp; Energy, Stocks, Currencies, Agriculture, Crypto, and Global Economy.
              </p>
            </div>
            <Link to="/news" className="text-sm font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              All Global News
            </Link>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {NEWS_TOPIC_FILTERS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setNewsTopic(topic.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  newsTopic === topic.id
                    ? 'bg-emerald-400 text-zinc-950 border-emerald-400'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-emerald-500'
                }`}
              >
                {topic.label}
              </button>
            ))}
          </div>

          {filteredNews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-sm text-zinc-400">
              {loading
                ? 'Loading verified market headlines...'
                : 'No headlines matched this sub-topic in the current news cycle. Select "All Market News" to view latest financial reporting.'}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
