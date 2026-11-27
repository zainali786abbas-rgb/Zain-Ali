import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, Search, X } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { EmergencyIncident, JobPostingItem, NewsItem } from '../types';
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
      return;
    }

    const timer = setTimeout(() => {
      if (q.length >= 2) recordSearch(q);
      const regParam = region !== 'Worldwide' ? `&region=${encodeURIComponent(region)}` : '';
      const dtParam = dateRange !== 'all' ? `&date=${encodeURIComponent(dateRange)}` : '';

      fetch(`/api/news?q=${encodeURIComponent(q)}${regParam}${dtParam}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.items)) setNewsMatches(d.items.slice(0, 8));
        })
        .catch(() => setNewsMatches([]));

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
    (showEmergencies ? emergencyMatches.length : 0);

  return (
    <>
      <SeoHead
        title="Global Search & Location Filter – Daily Life Helper"
        description="Search live news, emergencies, markets, gold, oil, stocks, cricket, jobs, companies, articles, cities, and countries across Daily Life Helper."
        path="/search"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-semibold text-emerald-400 mb-1">Global Search &amp; Discovery</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Search Across Daily Life Helper
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Search live news, accidents, stocks, gold, oil, crypto, cricket, jobs, companies, articles, and weather cities by region and date.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                placeholder="Search news, gold, oil, PSX, cricket, jobs, Apple, weather cities..."
                className="w-full pl-12 pr-20 py-3.5 text-base text-white rounded-xl border border-zinc-700 bg-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateQuery('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-800 rounded-md absolute right-3 top-1/2 -translate-y-1/2"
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
              className="px-3.5 py-3 text-sm text-white rounded-xl border border-zinc-700 bg-zinc-900"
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
              className="px-3.5 py-3 text-sm text-white rounded-xl border border-zinc-700 bg-zinc-900"
            >
              {DATE_FILTERS.map((df) => (
                <option key={df.id} value={df.id}>
                  {df.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-zinc-400">Popular searches:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => updateQuery(s)}
                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-200 hover:text-emerald-400"
              >
                {s}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-400">Recent searches:</span>
              {recentSearches.map((rs) => (
                <button
                  key={rs}
                  type="button"
                  onClick={() => updateQuery(rs)}
                  className="px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800 hover:border-emerald-500 text-zinc-300"
                >
                  {rs}
                </button>
              ))}
              <button
                type="button"
                onClick={clearSearchHistory}
                className="text-emerald-400 hover:underline ml-1"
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
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {totalCount === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-white">
              No matching results found{query ? ` for "${query}"` : ''}
            </p>
            <p className="text-sm text-zinc-400">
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
                      <div className="text-xs font-semibold text-emerald-400">
                        {res.category} · <span className="text-zinc-400 font-normal">{res.region}</span>
                      </div>
                      <div className="text-base font-semibold text-white">{res.title}</div>
                      <p className="text-sm text-zinc-300 line-clamp-2">{res.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />
                  </Link>
                ))}
              </div>
            )}

            {showNews && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-white">Live News Matches</h2>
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
                        <div className="text-xs text-zinc-400">
                          <span className="font-semibold text-emerald-400">{item.category}</span> · {item.country ?? 'Worldwide'} ·{' '}
                          {item.sourceName} · {formatTimestamp(item.publishedAt)}
                        </div>
                        <div className="text-base font-semibold text-white">{item.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-emerald-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {showEmergencies && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-white">Verified Incident &amp; Hazard Matches</h2>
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
                        <div className="text-xs text-amber-400">
                          {em.incidentType} · {em.location} · {formatTimestamp(em.publishedAt)}
                        </div>
                        <div className="text-base font-semibold text-white">{em.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-emerald-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {showJobs && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-white">Verified Live Job Matches</h2>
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
                        <div className="text-xs text-zinc-400">
                          <span className="font-semibold text-emerald-400">{job.category}</span> · {job.company} ·{' '}
                          {job.country}
                        </div>
                        <div className="text-base font-semibold text-white">{job.title}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-emerald-400 shrink-0" />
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
