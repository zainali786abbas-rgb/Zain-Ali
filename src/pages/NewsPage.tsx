import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink, FileSpreadsheet, PlayCircle, RefreshCw, Search, ShieldCheck, X } from 'lucide-react';
import { AdPlacementSlot } from '../components/AdPlacementSlot';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import type { ArchivedNewsItem, DailyBriefingDoc, MarketArchivePoint, NewsItem, NewsResponse } from '../types';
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

type NewsViewMode = 'live' | 'briefings' | 'archive';

export function NewsPage() {
  const [viewMode, setViewMode] = useState<NewsViewMode>('live');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [region, setRegion] = useState<string>('Worldwide');
  const [dateRange, setDateRange] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'video'>('all');
  const [activeVideoItem, setActiveVideoItem] = useState<NewsItem | null>(null);
  const [news, setNews] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

  // Briefings & Archive states
  const [briefings, setBriefings] = useState<DailyBriefingDoc[]>([]);
  const [selectedBriefingIdx, setSelectedBriefingIdx] = useState(0);
  const [archiveDate, setArchiveDate] = useState('');
  const [archiveRange, setArchiveRange] = useState<'all' | 'today' | 'yesterday' | '7d' | '30d'>('all');
  const [archiveVerFilter, setArchiveVerFilter] = useState('ALL');
  const [archiveData, setArchiveData] = useState<{
    news: ArchivedNewsItem[];
    markets: MarketArchivePoint[];
    availableDates: string[];
    totalNewsMatches: number;
    totalArchiveNews: number;
  } | null>(null);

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
    if (viewMode !== 'live') return;
    const t = setTimeout(() => {
      loadNews(selectedCategory, query, region, dateRange);
    }, 180);
    return () => clearTimeout(t);
  }, [viewMode, selectedCategory, query, region, dateRange]);

  useEffect(() => {
    if (viewMode === 'briefings') {
      fetch('/api/briefings?limit=7')
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.history)) setBriefings(d.history);
          else if (d.latest) setBriefings([d.latest]);
        })
        .catch(() => {});
    } else if (viewMode === 'archive') {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (archiveDate) params.set('date', archiveDate);
      else if (archiveRange !== 'all') params.set('range', archiveRange);
      if (selectedCategory !== 'All' && selectedCategory !== 'Breaking News') params.set('category', selectedCategory);
      if (region !== 'Worldwide') params.set('country', region);
      if (archiveVerFilter !== 'ALL') params.set('verification', archiveVerFilter);
      fetch(`/api/archive/search?${params.toString()}`)
        .then((r) => r.json())
        .then((d) => setArchiveData(d))
        .catch(() => {});
    }
  }, [viewMode, query, archiveDate, archiveRange, selectedCategory, region, archiveVerFilter]);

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

  const allLiveItems = news?.items ?? [];
  const playableVideoCount = allLiveItems.filter((item) => item.videoStatus === 'available').length;
  const visibleItems =
    mediaFilter === 'video' ? allLiveItems.filter((item) => item.videoStatus === 'available') : allLiveItems;
  const featured = visibleItems[0];
  const rest = visibleItems.slice(1);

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

  const activeBriefing = briefings[selectedBriefingIdx] ?? briefings[0] ?? null;

  return (
    <>
      <SeoHead
        title="Global Live News Center – Daily Life Helper"
        description="Stay informed with verified breaking news, 7-desk daily intelligence briefings, historical news archive, world affairs, Pakistan updates, markets, technology, AI, and emergency alerts."
        path="/news"
        schema={newsSchema}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <ScopedAnnouncementBanner section="news" />
        <AdPlacementSlot slotId="news_feed" />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#3B82F6] mb-1">Global Live News &amp; Verification Center</div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              {viewMode === 'briefings'
                ? 'Automated 7-Desk Daily Briefings'
                : viewMode === 'archive'
                  ? 'Verified Historical News & Market Archive'
                  : 'Latest Verified International & Regional Headlines'}
            </h1>
            <p className="text-xs text-[#FFFFFF] mt-1.5 tabular-nums">
              Sources: {news?.sourceSummary ?? 'Approved International RSS & Official Agencies'} ·{' '}
              {news ? formatDataModeLabel(news.dataMode) : 'Live'} · Updated:{' '}
              {formatTimestamp(news?.lastUpdated)}
            </p>
            {refreshNote && <p className="text-xs text-[#EF4444] mt-1 font-medium">{refreshNote}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['live', 'Live News Feed', ShieldCheck],
                ['briefings', 'Daily Briefings (7 Desks)', FileSpreadsheet],
                ['archive', 'Historical Archive', Calendar],
              ] as const
            ).map(([modeId, label, Icon]) => (
              <button
                key={modeId}
                type="button"
                onClick={() => setViewMode(modeId)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  viewMode === modeId
                    ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                    : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {viewMode !== 'briefings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search headlines, countries, sources..."
                  className="w-full pl-9 pr-8 py-2 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear news search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#EF4444]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                aria-label="Filter news by country or region"
                className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              {viewMode === 'live' ? (
                <>
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    aria-label="Filter news by publication date"
                    className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-[#22C55E] text-xs font-medium text-[#FFFFFF]"
                    aria-label="Refresh news"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </>
              ) : (
                <>
                  <select
                    value={archiveRange}
                    onChange={(e) => {
                      setArchiveDate('');
                      setArchiveRange(e.target.value as 'all' | 'today' | 'yesterday' | '7d' | '30d');
                    }}
                    className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900"
                  >
                    <option value="all">All Archived Dates</option>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                  </select>
                  <input
                    type="date"
                    value={archiveDate}
                    onChange={(e) => setArchiveDate(e.target.value)}
                    aria-label="Exact archive date"
                    className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 font-mono"
                  />
                  <select
                    value={archiveVerFilter}
                    onChange={(e) => setArchiveVerFilter(e.target.value)}
                    aria-label="Filter by verification status"
                    className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900"
                  >
                    <option value="ALL">All Verification States</option>
                    <option value="OFFICIAL SOURCE">OFFICIAL SOURCE</option>
                    <option value="VERIFIED">VERIFIED (Multi-Domain)</option>
                    <option value="DEVELOPING">DEVELOPING</option>
                    <option value="CORRECTED">CORRECTED</option>
                  </select>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                      : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {viewMode === 'live' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaFilter('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      mediaFilter === 'all'
                        ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E]'
                        : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                    }`}
                  >
                    All Reports ({allLiveItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaFilter('video')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      mediaFilter === 'video'
                        ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E]'
                        : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                    }`}
                  >
                    <PlayCircle className="w-3.5 h-3.5 text-[#EF4444]" aria-hidden="true" />
                    <span>Playable Authorized Videos ({playableVideoCount})</span>
                  </button>
                </div>
                <span className="text-[11px] text-[#FFFFFF]">
                  Video playback appears only for verified official broadcast feeds; other items remain text-only reports.
                </span>
              </div>
            )}
          </div>
        )}

        {viewMode === 'briefings' ? (
          !activeBriefing ? (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2 text-xs">
              <div className="text-base font-bold text-[#3B82F6]">Daily Briefing Compiling</div>
              <p className="text-[#FFFFFF]">
                The background briefing builder is collecting verified archive entries. Refresh in a moment to view today&apos;s 7-desk digest.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {briefings.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {briefings.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBriefingIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold ${
                        idx === selectedBriefingIdx
                          ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                          : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
                      }`}
                    >
                      {b.date}
                    </button>
                  ))}
                </div>
              )}

              <div className="rounded-xl bg-zinc-900 border border-[#22C55E]/40 p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#22C55E]">
                    DAILY INTELLIGENCE BRIEFING · {activeBriefing.date}
                  </span>
                  <span className="text-[#FFFFFF] font-mono tabular-nums">
                    {activeBriefing.totalVerifiedStories} Archived Stories · {activeBriefing.totalMarketAssets} Tracked Assets · Generated{' '}
                    {formatTimestamp(activeBriefing.generatedAt)}
                  </span>
                </div>
                <p className="text-sm text-[#FFFFFF] leading-relaxed">{activeBriefing.executiveSummary}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeBriefing.desks.map((desk) => (
                  <section key={desk.deskId} className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2.5">
                      <h2 className="font-serif text-lg font-bold text-[#3B82F6]">{desk.deskTitle}</h2>
                      <span className="text-[11px] font-semibold text-[#22C55E]">
                        {desk.highlights.length} record{desk.highlights.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    {desk.highlights.length === 0 ? (
                      <p className="text-xs text-[#FFFFFF]">{desk.summaryBullets[0]}</p>
                    ) : (
                      <ul className="space-y-2.5 text-xs">
                        {desk.highlights.map((h, i) => (
                          <li key={h.id || i} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800/80 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-[#22C55E]">
                                {h.verificationStatus || 'VERIFIED SNAPSHOT'}
                              </span>
                              <span className="text-[#FFFFFF] font-mono text-[11px]">
                                {h.sourceName}
                                {h.publishedAt ? ` · ${h.publishedAt.slice(0, 10)}` : ''}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-[#FFFFFF] flex items-center justify-between gap-2">
                              <span>{h.title}</span>
                              {h.metricValue && (
                                <span className="font-mono font-bold text-[#22C55E] shrink-0">{h.metricValue}</span>
                              )}
                            </div>
                            {h.url && (
                              <a
                                href={h.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B82F6] hover:text-[#22C55E]"
                              >
                                <span>Verify Source</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </div>
          )
        ) : viewMode === 'archive' ? (
          <div className="space-y-6">
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="text-[#FFFFFF]">
                Total Archive Records: <span className="font-mono font-bold text-[#22C55E]">{archiveData?.totalArchiveNews ?? 0}</span> news stories ·{' '}
                Showing <span className="font-mono font-bold text-[#3B82F6]">{archiveData?.news.length ?? 0}</span> of{' '}
                {archiveData?.totalNewsMatches ?? 0} matching records.
              </div>
              {archiveData && archiveData.availableDates.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[#3B82F6] font-semibold">Stored Dates:</span>
                  {archiveData.availableDates.slice(0, 5).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setArchiveDate(d === archiveDate ? '' : d)}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                        archiveDate === d
                          ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                          : 'bg-zinc-950 border-zinc-800 text-[#FFFFFF]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!archiveData || archiveData.news.length === 0 ? (
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
                <p className="text-base font-bold text-[#EF4444]">No Archived Records Found for Selected Filters</p>
                <p className="text-sm text-[#FFFFFF]">
                  We never fabricate missing historical records. Try another date, clear filters, or check stored dates above.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {archiveData.news.map((rec) => (
                  <article key={rec.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#3B82F6]">{rec.category}</span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold uppercase ${
                            rec.verificationStatus === 'VERIFIED' || rec.verificationStatus === 'OFFICIAL SOURCE'
                              ? 'text-[#22C55E]'
                              : rec.verificationStatus === 'DISPUTED'
                                ? 'text-[#EF4444]'
                                : 'text-[#3B82F6]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{rec.verificationStatus}</span>
                        </span>
                      </div>
                      <span className="font-mono text-[#FFFFFF]">{rec.eventDate}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#FFFFFF] leading-snug">{rec.headline}</h3>
                    <p className="text-xs text-[#FFFFFF] leading-relaxed">{rec.summary}</p>
                    <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FFFFFF]">
                      <span>
                        {rec.sourceName} ({rec.supportingSources.length} corroborated domain
                        {rec.supportingSources.length === 1 ? '' : 's'})
                      </span>
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:text-[#3B82F6]"
                      >
                        <span>Original Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {archiveData && archiveData.markets.length > 0 && (
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 text-xs">
                <h2 className="text-base font-bold text-[#3B82F6]">Archived Market Price Snapshots</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {archiveData.markets.slice(0, 12).map((m) => (
                    <div key={m.id} className="rounded-lg bg-zinc-950 border border-zinc-800 p-3 space-y-1">
                      <div className="font-semibold text-[#3B82F6] truncate">{m.assetLabel}</div>
                      <div className="font-mono text-base font-bold text-[#22C55E] tabular-nums">
                        {m.value.toLocaleString()} {m.unit}
                      </div>
                      <div className="font-mono text-[11px] text-[#FFFFFF]">{m.date} · {m.sourceName}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-[#EF4444]">
              {news?.error
                ? 'Live News Feeds Currently Unavailable'
                : mediaFilter === 'video'
                  ? 'No Authorized Video Reports in Selected Filter'
                  : 'No Matching News Items'}
            </p>
            <p className="text-sm text-[#FFFFFF]">
              {news?.error
                ? 'Public RSS feeds could not be reached right now. Try refreshing or switching categories.'
                : mediaFilter === 'video'
                  ? 'The selected publisher or category currently provides text articles only without an authorized video stream. Switch back to All Reports to read all verified headlines.'
                  : 'Try clearing your search, expanding the date window, or choosing Worldwide / All categories.'}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {featured && (
              <div
                className={`rounded-xl bg-zinc-900 border text-[#FFFFFF] p-6 sm:p-8 flex flex-col justify-between gap-4 ${
                  featured.isBreaking ? 'border-[#EF4444]/60' : 'border-[#22C55E]/50'
                }`}
              >
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#FFFFFF]">
                  <span className={`font-semibold ${featured.isBreaking ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
                    {featured.isBreaking ? 'Breaking Report' : 'Featured Report'}
                  </span>
                  {featured.verificationStatus && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#22C55E] uppercase">{featured.verificationStatus}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="text-[#3B82F6] font-semibold">{featured.category}</span>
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
                  {featured.videoStatus === 'available' ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#EF4444]">Authorized Video Ready</span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FFFFFF]/80">Text Report (No Video Stream)</span>
                    </>
                  )}
                </div>
                <h2
                  className={`font-serif text-2xl sm:text-3xl font-bold leading-snug ${
                    featured.isBreaking ? 'text-[#EF4444]' : 'text-[#3B82F6]'
                  }`}
                >
                  {featured.title}
                </h2>
                <p className="text-sm sm:text-base text-[#FFFFFF] max-w-3xl leading-relaxed">{featured.summary}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {featured.videoStatus === 'available' && (featured.videoEmbedUrl || featured.videoUrl) && (
                    <button
                      type="button"
                      onClick={() => setActiveVideoItem(featured)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#EF4444] hover:bg-red-700 rounded-lg transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Play Official Video</span>
                    </button>
                  )}
                  <a
                    href={featured.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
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

      {activeVideoItem && (
        <VideoPlayerModal item={activeVideoItem} onClose={() => setActiveVideoItem(null)} />
      )}
    </>
  );
}

