import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, History, Search, X } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { trackPlatformEvent } from '../context/SiteConfigContext';
import type { ArchivedNewsItem, EmergencyIncident, JobPostingItem, MarketArchivePoint, NewsItem } from '../types';
import { formatTimestamp } from '../utils/formatters';
import { searchPlatformContent } from '../utils/searchEngine';

const SEARCH_FILTERS = [
  'All',
  'News',
  'Accidents & Emergencies',
  'Jobs',
  'Companies',
  'Articles',
  'Markets',
  'Weather Cities',
  'Tools',
  'Business',
  'Technology',
  'Education',
  'Travel',
];

const REGION_FILTERS = [
  'Worldwide',
  'Pakistan',
  'Asia',
  'Europe',
  'Middle East',
  'North America',
  'South America',
  'Africa',
];

const DATE_FILTERS = [
  { id: 'all', label: 'Any Date' },
  { id: '24h', label: 'Last 24 Hours' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
];

const SUGGESTIONS = ['Gold Price', 'Cricket', 'Faisalabad Weather', 'Bitcoin', 'Oil Prices', 'AI Assistant', 'Flight Tracker', 'Scholarships'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { recentSearches, recordSearch, clearSearchHistory } = usePersonalStore();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('Worldwide');
  const [dateRange, setDateRange] = useState('all');

  const [newsMatches, setNewsMatches] = useState<NewsItem[]>([]);
  const [jobMatches, setJobMatches] = useState<JobPostingItem[]>([]);
  const [emergencyMatches, setEmergencyMatches] = useState<EmergencyIncident[]>([]);
  const [archivedNews, setArchivedNews] = useState<ArchivedNewsItem[]>([]);
  const [archivedMarkets, setArchivedMarkets] = useState<MarketArchivePoint[]>([]);

  // Historical Fact & Archive Question Answering
  const [archiveQuestion, setArchiveQuestion] = useState('');
  const [archiveAskBusy, setArchiveAskBusy] = useState(false);
  const [archiveAskResult, setArchiveAskResult] = useState<{
    ok: boolean;
    answer: string;
    recordsFound: boolean;
    citations: Array<{ type: 'news' | 'market'; title: string; sourceName: string; date: string; verificationStatus?: string; url?: string; metric?: string }>;
  } | null>(null);

  useEffect(() => {
    const qVal = searchParams.get('q') ?? '';
    setQuery(qVal);
    if (qVal.trim().length >= 2) recordSearch(qVal);
  }, [searchParams, recordSearch]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 && category !== 'News' && category !== 'Jobs' && category !== 'Accidents & Emergencies') {
      setNewsMatches([]);
      setJobMatches([]);
      setEmergencyMatches([]);
      setArchivedNews([]);
      setArchivedMarkets([]);
      return;
    }

    const timer = setTimeout(() => {
      if (q.length >= 2) {
        recordSearch(q);
        trackPlatformEvent({ path: '/search', searchQuery: q });
      }
      const regParam = region !== 'Worldwide' ? `&region=${encodeURIComponent(region)}` : '';
      const dtParam = dateRange !== 'all' ? `&date=${encodeURIComponent(dateRange)}` : '';

      fetch(`/api/news?q=${encodeURIComponent(q)}${regParam}${dtParam}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.items)) setNewsMatches(d.items.slice(0, 8));
        })
        .catch(() => setNewsMatches([]));

      fetch(`/api/archive/search?q=${encodeURIComponent(q)}${region !== 'Worldwide' ? `&country=${encodeURIComponent(region)}` : ''}&limit=8`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.news)) setArchivedNews(d.news.slice(0, 6));
          if (Array.isArray(d.markets)) setArchivedMarkets(d.markets.slice(0, 6));
        })
        .catch(() => {
          setArchivedNews([]);
          setArchivedMarkets([]);
        });

      fetch(`/api/jobs?q=${encodeURIComponent(q)}${regParam}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.items)) setJobMatches(d.items.slice(0, 6));
        })
        .catch(() => setJobMatches([]));

      fetch(`/api/emergencies?${regParam ? regParam.slice(1) : ''}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.items)) {
            const lq = q.toLowerCase();
            const hits = lq
              ? d.items.filter(
                  (e: EmergencyIncident) =>
                    e.title.toLowerCase().includes(lq) ||
                    e.location.toLowerCase().includes(lq) ||
                    e.incidentType.toLowerCase().includes(lq),
                )
              : d.items;
            setEmergencyMatches(hits.slice(0, 5));
          }
        })
        .catch(() => setEmergencyMatches([]));
    }, 260);

    return () => clearTimeout(timer);
  }, [query, region, dateRange, category, recordSearch]);

  const handleAskArchive = async (e: FormEvent) => {
    e.preventDefault();
    if (!archiveQuestion.trim()) return;
    setArchiveAskBusy(true);
    try {
      const res = await fetch('/api/archive/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: archiveQuestion.trim(),
          country: region !== 'Worldwide' ? region : undefined,
        }),
      });
      const json = await res.json();
      setArchiveAskResult(json);
    } catch {
      setArchiveAskResult({
        ok: false,
        answer: 'Unable to reach historical archive query service.',
        recordsFound: false,
        citations: [],
      });
    } finally {
      setArchiveAskBusy(false);
    }
  };

  const localResults = useMemo(() => {
    if (['News', 'Jobs', 'Accidents & Emergencies'].includes(category)) return [];
    return searchPlatformContent(query, category, region);
  }, [query, category, region]);

  const updateQuery = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  const showNews = (category === 'All' || category === 'News') && newsMatches.length > 0;
  const showJobs = (category === 'All' || category === 'Jobs') && jobMatches.length > 0;
  const showEmergencies =
    (category === 'All' || category === 'Accidents & Emergencies') && emergencyMatches.length > 0;

  const totalCount =
    localResults.length +
    (showNews ? newsMatches.length : 0) +
    (showJobs ? jobMatches.length : 0) +
    (showEmergencies ? emergencyMatches.length : 0) +
    archivedNews.length +
    archivedMarkets.length;

  return (
    <>
      <SeoHead
        title="Global Search & Location Filter – Daily Life Helper"
        description="Search live news, emergencies, markets, gold, oil, stocks, cricket, jobs, companies, articles, cities, and countries across Daily Life Helper."
        path="/search"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">Global Search &amp; Discovery</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
            Search Across Daily Life Helper
          </h1>
          <p className="text-sm text-[#FFFFFF] mt-1">
            Search live news, accidents, stocks, gold, oil, crypto, cricket, jobs, companies, articles, and weather cities by region and date.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#FFFFFF] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                placeholder="Search news, gold, oil, PSX, cricket, jobs, Apple, weather cities..."
                className="w-full pl-12 pr-20 py-3.5 text-base text-[#FFFFFF] rounded-xl border border-zinc-700 bg-zinc-900 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateQuery('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#FFFFFF] hover:text-[#EF4444] bg-zinc-800 rounded-md absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter by region or country"
              className="px-3.5 py-3 text-sm text-[#FFFFFF] rounded-xl border border-zinc-700 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            >
              {REGION_FILTERS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Filter news by date"
              className="px-3.5 py-3 text-sm text-[#FFFFFF] rounded-xl border border-zinc-700 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            >
              {DATE_FILTERS.map((df) => (
                <option key={df.id} value={df.id}>
                  {df.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#3B82F6] font-semibold">Popular searches:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => updateQuery(s)}
                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF] hover:text-[#22C55E]"
              >
                {s}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#3B82F6] font-semibold">Recent searches:</span>
              {recentSearches.map((rs) => (
                <button
                  key={rs}
                  type="button"
                  onClick={() => updateQuery(rs)}
                  className="px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF]"
                >
                  {rs}
                </button>
              ))}
              <button
                type="button"
                onClick={clearSearchHistory}
                className="text-[#EF4444] hover:underline ml-1 font-medium"
              >
                Clear History
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SEARCH_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                  : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Historical Archive Fact Q&A */}
        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#3B82F6]">
            <History className="w-4 h-4 text-[#22C55E]" />
            <span>Ask Historical Fact &amp; Price Archive</span>
          </div>
          <p className="text-xs text-[#FFFFFF]">
            Query archived news and historical market snapshots by topic, asset, or date (e.g., &ldquo;Gold price today&rdquo;, &ldquo;What happened on 2026-11-29?&rdquo;). Answers come strictly from verified platform archives.
          </p>
          <form onSubmit={handleAskArchive} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={archiveQuestion}
              onChange={(e) => setArchiveQuestion(e.target.value)}
              placeholder="Ask about archived news, gold/oil/FX snapshots, or a YYYY-MM-DD date..."
              className="flex-1 px-3.5 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
            <button
              type="submit"
              disabled={archiveAskBusy}
              className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-semibold text-[#FFFFFF] disabled:opacity-50"
            >
              {archiveAskBusy ? 'Checking Archive...' : 'Query Archive'}
            </button>
          </form>
          {archiveAskResult && (
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4 space-y-2.5 text-xs">
              <div className={`font-semibold ${archiveAskResult.recordsFound ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                {archiveAskResult.recordsFound ? 'Verified Archive Match' : 'No Matching Archive Record'}
              </div>
              <p className="text-[#FFFFFF] whitespace-pre-line leading-relaxed">{archiveAskResult.answer}</p>
              {archiveAskResult.citations.length > 0 && (
                <div className="pt-2 border-t border-zinc-800 space-y-1">
                  {archiveAskResult.citations.map((c, idx) => (
                    <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FFFFFF]">
                      <span>
                        <span className="font-semibold text-[#3B82F6] uppercase">{c.type}</span> · {c.title}
                        {c.metric ? ` (${c.metric})` : ''}
                      </span>
                      <span className="font-mono">{c.sourceName} · {c.date.slice(0, 10)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {totalCount === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-[#EF4444]">
              No matching results found{query ? ` for "${query}"` : ''}
            </p>
            <p className="text-sm text-[#FFFFFF]">
              Try broader keywords such as &ldquo;gold&rdquo;, &ldquo;cricket&rdquo;, &ldquo;weather&rdquo;, or set Region to Worldwide.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {localResults.length > 0 && (
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                {localResults.map((res) => (
                  <Link
                    key={res.id}
                    to={res.path}
                    className="p-5 flex items-center justify-between gap-4 hover:bg-zinc-800/60 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-semibold text-[#3B82F6]">
                        {res.category} · <span className="text-[#FFFFFF] font-normal">{res.region}</span>
                      </div>
                      <div className="text-base font-semibold text-[#22C55E]">{res.title}</div>
                      <p className="text-sm text-[#FFFFFF] line-clamp-2">{res.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#22C55E] shrink-0" />
                  </Link>
                ))}
              </div>
            )}

            {showNews && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[#3B82F6]">Live News Matches</h2>
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                  {newsMatches.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-5 flex items-center justify-between gap-4 hover:bg-zinc-800/60 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#FFFFFF]">
                          <span className="font-semibold text-[#3B82F6]">{item.category}</span> · {item.country ?? 'Worldwide'} ·{' '}
                          {item.sourceName} · {formatTimestamp(item.publishedAt)}
                        </div>
                        <div className="text-base font-semibold text-[#FFFFFF]">{item.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#22C55E] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {showEmergencies && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[#EF4444]">Verified Incident &amp; Hazard Matches</h2>
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                  {emergencyMatches.map((em) => (
                    <a
                      key={em.id}
                      href={em.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-5 flex items-center justify-between gap-4 hover:bg-zinc-800/60 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#EF4444] font-semibold">
                          {em.incidentType} · {em.location} · {formatTimestamp(em.publishedAt)}
                        </div>
                        <div className="text-base font-semibold text-[#FFFFFF]">{em.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#22C55E] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {archivedNews.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[#22C55E]">Archived News Records</h2>
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                  {archivedNews.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-5 flex items-center justify-between gap-4 hover:bg-zinc-800/60 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#FFFFFF]">
                          <span className="font-bold text-[#22C55E]">{item.verificationStatus}</span> ·{' '}
                          <span className="font-semibold text-[#3B82F6]">{item.category}</span> · {item.sourceName} · {item.eventDate}
                        </div>
                        <div className="text-base font-semibold text-[#FFFFFF]">{item.headline}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#22C55E] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {archivedMarkets.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[#3B82F6]">Archived Market Price Snapshots</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {archivedMarkets.map((m) => (
                    <div key={m.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 space-y-1 text-xs">
                      <div className="font-semibold text-[#3B82F6]">{m.assetLabel}</div>
                      <div className="font-mono text-base font-bold text-[#22C55E] tabular-nums">
                        {m.value.toLocaleString()} {m.unit}
                      </div>
                      <div className="font-mono text-[#FFFFFF]">{m.date} · {m.sourceName}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showJobs && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[#22C55E]">Verified Live Job Matches</h2>
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                  {jobMatches.map((job) => (
                    <a
                      key={job.id}
                      href={job.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-5 flex items-center justify-between gap-4 hover:bg-zinc-800/60 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#FFFFFF]">
                          <span className="font-semibold text-[#3B82F6]">{job.category}</span> · {job.company} ·{' '}
                          {job.country}
                        </div>
                        <div className="text-base font-semibold text-[#FFFFFF]">{job.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#22C55E] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
