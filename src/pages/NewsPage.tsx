import { useEffect, useState } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import type { NewsResponse } from '../types';
import { formatDataModeLabel, formatTimestamp } from '../utils/formatters';

const NEWS_CATEGORIES = [
  'All',
  'Breaking News',
  'World',
  'Pakistan',
  'International Politics',
  'Business',
  'Financial',
  'Technology',
  'AI',
  'Science',
  'Health & Lifestyle',
  'Education',
  'Entertainment',
  'Sports',
  'Cricket',
  'Environment',
  'Agriculture',
  'Energy',
  'Travel & Tourism',
  'Accident & Emergency',
];

const REGIONS = ['Worldwide', 'Pakistan', 'Asia', 'Middle East', 'Europe', 'North America', 'South America', 'Africa'];
const DATE_FILTERS = [
  { id: 'all', label: 'Any Date' },
  { id: '24h', label: 'Last 24 Hours' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
];

export function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [region, setRegion] = useState<string>('Worldwide');
  const [dateRange, setDateRange] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [news, setNews] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

  const loadNews = async (cat: string, q: string, reg: string, dt: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat !== 'All') params.set('category', cat);
      if (q.trim()) params.set('q', q.trim());
      if (reg !== 'Worldwide') params.set('region', reg);
      if (dt !== 'all') params.set('date', dt);
      const res = await fetch(`/api/news?${params.toString()}`);
      const json = (await res.json()) as NewsResponse;
      setNews(json);
    } catch {
      setNews({
        items: [],
        sourceSummary: 'Public News RSS Feeds',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: 'Unable to fetch news feed.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      loadNews(selectedCategory, query, region, dateRange);
    }, 180);
    return () => clearTimeout(t);
  }, [selectedCategory, query, region, dateRange]);

  const handleForceRefresh = async () => {
    setRefreshNote(null);
    try {
      const r = await fetch('/api/cache/refresh', { method: 'POST' });
      const status = (await r.json()) as { cleared?: boolean; cooldownRemainingSec?: number };
      if (!status.cleared && status.cooldownRemainingSec) {
        setRefreshNote(`Feeds refreshed recently. Next manual purge available in ${status.cooldownRemainingSec}s.`);
      }
    } catch {
      // Proceed with reload
    }
    loadNews(selectedCategory, query, region, dateRange);
  };

  const featured = news?.items[0];
  const rest = news?.items.slice(1) ?? [];

  const newsSchema = featured
    ? {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: featured.title,
        datePublished: featured.publishedAt,
        publisher: { '@type': 'Organization', name: featured.sourceName },
        mainEntityOfPage: featured.url,
      }
    : undefined;

  return (
    <>
      <SeoHead
        title="Global Live News Center – Daily Life Helper"
        description="Stay informed with breaking news, world affairs, Pakistan updates, business, markets, technology, AI, science, sports, cricket, entertainment, and emergency alerts from verified publishers."
        path="/news"
        schema={newsSchema}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-400 mb-1">Global Live News Center</div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              Latest Verified International &amp; Regional Headlines
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5 tabular-nums">
              Sources: {news?.sourceSummary ?? 'Public RSS Feeds'} ·{' '}
              {news ? formatDataModeLabel(news.dataMode) : 'Loading'} · Updated:{' '}
              {formatTimestamp(news?.lastUpdated)}
            </p>
            {refreshNote && <p className="text-xs text-amber-300 mt-1">{refreshNote}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headlines, countries, sources..."
                className="w-full pl-9 pr-8 py-2 text-sm text-white rounded-lg border border-zinc-700 bg-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear news search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter news by country or region"
              className="px-3 py-2 text-xs text-white rounded-lg border border-zinc-700 bg-zinc-900"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Filter news by publication date"
              className="px-3 py-2 text-xs text-white rounded-lg border border-zinc-700 bg-zinc-900"
            >
              {DATE_FILTERS.map((df) => (
                <option key={df.id} value={df.id}>
                  {df.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleForceRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-emerald-500 text-xs font-medium text-zinc-200"
              aria-label="Refresh news"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : news?.items.length === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-white">
              {news.error ? 'Live News Feeds Currently Unavailable' : 'No Matching News Items'}
            </p>
            <p className="text-sm text-zinc-400">
              {news.error
                ? 'Public RSS feeds could not be reached right now. Try refreshing or switching categories.'
                : 'Try clearing your search, expanding the date window, or choosing Worldwide / All categories.'}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {featured && (
              <div className="rounded-xl bg-zinc-900 border border-emerald-500/40 text-white p-6 sm:p-8 flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
                  <span className="font-semibold text-emerald-400">
                    {featured.isBreaking ? 'Breaking Report' : 'Featured Report'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.category}</span>
                  {featured.country && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{featured.country}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{featured.sourceName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatTimestamp(featured.publishedAt)}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug text-white">{featured.title}</h2>
                <p className="text-sm sm:text-base text-zinc-300 max-w-3xl leading-relaxed">{featured.summary}</p>
                <div>
                  <a
                    href={featured.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
                  >
                    Read Full Story at {featured.sourceName}
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
