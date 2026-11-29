import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin, RefreshCw, Search, Trophy, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NewsCard } from '../components/cards/NewsCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import type { SportsResponse, SportsScoreItem } from '../types';
import { formatDataModeLabel, formatTimestamp } from '../utils/formatters';

const TOURNAMENT_STANDINGS_LINKS = [
  {
    name: 'ICC Official Cricket Rankings & Standings',
    desc: 'Official Test, ODI, T20I team rankings, World Test Championship tables, and ICC tournament standings.',
    url: 'https://www.icc-cricket.com/rankings',
  },
  {
    name: 'ESPNcricinfo Live Match Center & Statsguru',
    desc: 'Ball-by-ball commentary, international & domestic scorecards, Pakistan Super League (PSL), and player career records.',
    url: 'https://www.espncricinfo.com/',
  },
  {
    name: 'Pakistan Cricket Board (PCB) Official',
    desc: 'Official Pakistan men’s, women’s, domestic Quaid-e-Azam Trophy, and PSL schedules and squads.',
    url: 'https://www.pcb.com.pk/',
  },
  {
    name: 'BBC Sport Football & Premier League Tables',
    desc: 'Live football league standings, Champions League fixtures, and match reports across major European leagues.',
    url: 'https://www.bbc.com/sport/football/tables',
  },
];

type MatchStateFilter = 'all' | 'live' | 'upcoming' | 'completed';
type SportTypeFilter = 'All' | 'Cricket' | 'Football';

export function SportsPage() {
  const [data, setData] = useState<SportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'cricket' | 'football' | 'other'>('cricket');
  const [stateFilter, setStateFilter] = useState<MatchStateFilter>('all');
  const [sportFilter, setSportFilter] = useState<SportTypeFilter>('All');
  const [matchQuery, setMatchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<SportsScoreItem | null>(null);

  const loadSports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sports');
      setData((await res.json()) as SportsResponse);
    } catch {
      setData({
        liveScores: [],
        cricketNews: [],
        footballNews: [],
        otherSportsNews: [],
        sourceSummary: 'ESPNcricinfo & ESPN Football Scoreboards',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSports();
  }, [loadSports]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      void loadSports();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, loadSports]);

  useEffect(() => {
    if (!selectedMatch) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMatch(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMatch]);

  const allMatches = data?.liveScores ?? [];

  const counts = useMemo(() => {
    return {
      all: allMatches.length,
      live: allMatches.filter((m) => m.matchState === 'live').length,
      upcoming: allMatches.filter((m) => m.matchState === 'upcoming').length,
      completed: allMatches.filter((m) => m.matchState === 'completed').length,
    };
  }, [allMatches]);

  const filteredMatches = useMemo(() => {
    const q = matchQuery.trim().toLowerCase();
    return allMatches.filter((m) => {
      if (stateFilter !== 'all' && m.matchState !== stateFilter) return false;
      if (sportFilter !== 'All' && m.sport !== sportFilter) return false;
      if (!q) return true;
      return `${m.title} ${m.teamA} ${m.teamB} ${m.tournament} ${m.venue ?? ''}`.toLowerCase().includes(q);
    });
  }, [allMatches, stateFilter, sportFilter, matchQuery]);

  const cricketArticles = ARTICLES.filter((a) => a.category === 'Cricket Match Analysis');

  return (
    <>
      <SeoHead
        title="Cricket & International Sports Center – Daily Life Helper"
        description="Follow live cricket and football match scorecards, upcoming schedules, completed results, Pakistan cricket updates, and official tournament standings."
        path="/sports"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <ScopedAnnouncementBanner section="sports" />
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B82F6]">
              <Trophy className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <span>Cricket &amp; Global Sports Center</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
              Live Matches, Upcoming Fixtures &amp; Global Sports Results
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
              Verified cricket scorecards from ESPNcricinfo and live football fixtures/results from ESPN scoreboards—separated cleanly into live, upcoming, and completed matches.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#FFFFFF] tabular-nums">
              <span>
                {data?.sourceSummary ?? 'ESPNcricinfo & ESPN'} · {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated:{' '}
                {formatTimestamp(data?.lastUpdated)}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRefresh((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                    autoRefresh
                      ? 'bg-zinc-950 border-[#22C55E] text-[#22C55E]'
                      : 'bg-zinc-950 border-zinc-700 text-[#FFFFFF]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{autoRefresh ? 'Auto-Refresh: 60s On' : 'Auto-Refresh: Off'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void loadSports()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh Scores</span>
                </button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-black">
            <ImageWithFallback
              src="/src/assets/images/poster_sports_cricket_1795784132837.jpg"
              alt="International floodlit cricket stadium turf and red leather cricket ball"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Live, Upcoming & Completed Scoreboard */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
                Match Center: Live, Upcoming &amp; Completed
              </h2>
              <p className="text-xs text-[#FFFFFF] mt-1">
                Filter active live matches, scheduled fixtures, or completed results, and open any card for full match telemetry and official scorecards.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={matchQuery}
                  onChange={(e) => setMatchQuery(e.target.value)}
                  placeholder="Search team or league..."
                  aria-label="Search matches by team or tournament"
                  className="pl-8 pr-3 py-1.5 text-xs text-[#FFFFFF] bg-zinc-900 border border-zinc-700 rounded-lg placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              {(['All', 'Cricket', 'Football'] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSportFilter(sp)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    sportFilter === sp
                      ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                      : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All Matches (${counts.all})`],
                ['live', `Live Now (${counts.live})`],
                ['upcoming', `Upcoming Fixtures (${counts.upcoming})`],
                ['completed', `Completed Results (${counts.completed})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStateFilter(key)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
                  stateFilter === key
                    ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                    : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-44 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : filteredMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMatches.map((match) => {
                const stateColor =
                  match.matchState === 'live'
                    ? 'text-[#EF4444]'
                    : match.matchState === 'completed'
                      ? 'text-[#22C55E]'
                      : 'text-[#3B82F6]';
                return (
                  <div
                    key={match.id}
                    className={`rounded-xl bg-zinc-900 border p-5 flex flex-col justify-between space-y-3 transition-colors ${
                      match.matchState === 'live' ? 'border-[#EF4444]/60 hover:border-[#EF4444]' : 'border-zinc-800 hover:border-[#22C55E]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#3B82F6]">{match.sport}</span>
                        <span className={`font-bold uppercase tracking-wide tabular-nums ${stateColor}`}>
                          {match.statusText}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#FFFFFF] leading-snug">{match.title}</h3>

                      {(match.scoreA !== undefined || match.scoreB !== undefined) && (
                        <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono tabular-nums">
                          <div className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2">
                            <div className="font-sans text-[#FFFFFF] truncate">{match.teamA}</div>
                            <div className="font-bold text-[#22C55E] mt-0.5">{match.scoreA || '—'}</div>
                          </div>
                          <div className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2">
                            <div className="font-sans text-[#FFFFFF] truncate">{match.teamB}</div>
                            <div className="font-bold text-[#3B82F6] mt-0.5">{match.scoreB || '—'}</div>
                          </div>
                        </div>
                      )}

                      <div className="text-xs text-[#FFFFFF] space-y-0.5 tabular-nums">
                        <div>{match.tournament}</div>
                        {match.venue && <div className="opacity-90">{match.venue}</div>}
                        <div>Feed synced: {formatTimestamp(match.publishedAt)}</div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedMatch(match)}
                        className="font-semibold text-[#3B82F6] hover:text-[#22C55E] transition-colors"
                      >
                        Open Match Details
                      </button>
                      <a
                        href={match.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:underline"
                      >
                        <span>Official Scorecard</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-sm text-[#FFFFFF]">
              No matches matched your current filter ({stateFilter} · {sportFilter}). Reset filters or inspect verified sports coverage below.
            </div>
          )}
        </section>

        {/* Sports News Tabs */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Latest Sports Coverage</h2>
            <div className="flex items-center gap-1.5 p-1 bg-zinc-900 border border-zinc-800 rounded-lg">
              {[
                { id: 'cricket', label: 'Cricket & Pakistan' },
                { id: 'football', label: 'Football' },
                { id: 'other', label: 'Tennis & Other Sports' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    tab === t.id ? 'bg-[#15803D] text-[#FFFFFF]' : 'text-[#FFFFFF] hover:text-[#22C55E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(tab === 'cricket' ? data?.cricketNews : tab === 'football' ? data?.footballNews : data?.otherSportsNews)?.map(
              (item) => <NewsCard key={item.id} item={item} />,
            )}
          </div>
        </section>

        {/* Official Standings & Cricket Match Analysis */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-zinc-800">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Official Standings, Points Tables &amp; Stats Portals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TOURNAMENT_STANDINGS_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-[#22C55E] transition-colors flex flex-col justify-between space-y-3"
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#3B82F6]">{link.name}</h3>
                    <p className="text-xs text-[#FFFFFF] mt-1.5 leading-relaxed">{link.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22C55E]">
                    <span>Open Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">Cricket Analysis</h2>
            {cricketArticles.map((art) => (
              <Link
                key={art.slug}
                to={`/articles/${art.slug}`}
                className="block rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-[#22C55E] transition-colors space-y-2"
              >
                <div className="text-xs font-semibold text-[#3B82F6]">{art.category}</div>
                <h3 className="text-base font-semibold text-[#3B82F6]">{art.title}</h3>
                <p className="text-sm text-[#FFFFFF] leading-relaxed">{art.summary}</p>
                <span className="inline-block text-xs font-semibold text-[#22C55E] pt-1">Read Full Guide</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Match Detail Modal */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-detail-title"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-700 p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <div className="text-xs font-semibold text-[#3B82F6]">
                  {selectedMatch.sport} · {selectedMatch.tournament}
                </div>
                <h3 id="match-detail-title" className="font-serif text-xl sm:text-2xl font-bold text-[#22C55E] mt-1">
                  {selectedMatch.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
                aria-label="Close match details"
                className="p-1.5 rounded-lg text-[#FFFFFF] hover:text-[#EF4444] border border-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1">
                <div className="text-[#FFFFFF]">Match Status</div>
                <div
                  className={`font-bold uppercase ${
                    selectedMatch.matchState === 'live'
                      ? 'text-[#EF4444]'
                      : selectedMatch.matchState === 'completed'
                        ? 'text-[#22C55E]'
                        : 'text-[#3B82F6]'
                  }`}
                >
                  {selectedMatch.statusText}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1">
                <div className="text-[#FFFFFF]">Provider Source</div>
                <div className="font-semibold text-[#FFFFFF]">{selectedMatch.sourceName}</div>
              </div>
              {selectedMatch.venue && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1 sm:col-span-2">
                  <div className="text-[#FFFFFF] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
                    <span>Stadium / Venue</span>
                  </div>
                  <div className="font-semibold text-[#FFFFFF]">{selectedMatch.venue}</div>
                </div>
              )}
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1 sm:col-span-2">
                <div className="text-[#FFFFFF] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                  <span>Scheduled / Verified Feed Timestamp</span>
                </div>
                <div className="font-mono text-[#FFFFFF] tabular-nums">{formatTimestamp(selectedMatch.publishedAt)}</div>
              </div>
            </div>

            {selectedMatch.detailText && (
              <p className="text-sm text-[#FFFFFF] leading-relaxed bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                {selectedMatch.detailText}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
                className="px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-zinc-950 border border-zinc-700 rounded-lg hover:border-[#22C55E]"
              >
                Close
              </button>
              <a
                href={selectedMatch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg"
              >
                <span>Open Official Live Scorecard</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
