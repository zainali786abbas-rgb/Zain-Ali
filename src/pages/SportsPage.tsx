import { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NewsCard } from '../components/cards/NewsCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import type { SportsResponse } from '../types';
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

export function SportsPage() {
  const [data, setData] = useState<SportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'cricket' | 'football' | 'other'>('cricket');

  const loadSports = async () => {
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
        sourceSummary: 'ESPNcricinfo & BBC Sport',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSports();
  }, []);

  const cricketArticles = ARTICLES.filter((a) => a.category === 'Cricket Match Analysis');

  return (
    <>
      <SeoHead
        title="Cricket & International Sports Center – Daily Life Helper"
        description="Follow live and latest verified cricket match scorecards, Pakistan cricket updates, ICC tournaments, football news, tennis, and official tournament standings."
        path="/sports"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>Cricket &amp; Global Sports Center</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              International Cricket, Match Scores &amp; Global Sports Updates
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Verified cricket match scores from ESPNcricinfo alongside Pakistan cricket, ICC tournaments, international leagues, football, and tennis reporting.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-zinc-400 tabular-nums">
              <span>
                {data?.sourceSummary ?? 'ESPNcricinfo & BBC Sport'} · {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated:{' '}
                {formatTimestamp(data?.lastUpdated)}
              </span>
              <button
                type="button"
                onClick={loadSports}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Scores</span>
              </button>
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

        {/* Live & Latest Verified Cricket Scoreboard */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-bold text-white">
                Cricket Match Scorecards &amp; Recent Results
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Matches marked &ldquo;Live Match In Progress&rdquo; denote active play on the ESPNcricinfo feed; others represent latest verified scorecards/scheduled fixtures (not live).
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-40 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : data?.liveScores.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.liveScores.map((match) => (
                <div
                  key={match.id}
                  className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between space-y-3 hover:border-emerald-500/60 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-400">{match.sport}</span>
                      <span className={match.isLive ? 'text-amber-400 font-semibold' : 'text-zinc-400'}>
                        {match.statusText}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white leading-snug">{match.title}</h3>
                    <div className="text-xs text-zinc-400">
                      {match.tournament} · Verified feed {formatTimestamp(match.publishedAt)}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">{match.sourceName}</span>
                    <a
                      href={match.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:underline"
                    >
                      <span>View Match Details</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-sm text-zinc-300">
              Live cricket scorecard stream is currently unavailable or no active feed entries returned. Check ESPNcricinfo or BBC Cricket news below for confirmed match reports.
            </div>
          )}
        </section>

        {/* Sports News Tabs */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-white">Latest Sports Coverage</h2>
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
                    tab === t.id ? 'bg-emerald-400 text-zinc-950' : 'text-zinc-300 hover:text-white'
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
            <h2 className="font-serif text-2xl font-bold text-white">Official Standings, Points Tables &amp; Stats Portals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TOURNAMENT_STANDINGS_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-emerald-500/60 transition-colors flex flex-col justify-between space-y-3"
                >
                  <div>
                    <h3 className="text-base font-semibold text-white">{link.name}</h3>
                    <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{link.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <span>Open Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-white">Cricket Analysis</h2>
            {cricketArticles.map((art) => (
              <Link
                key={art.slug}
                to={`/articles/${art.slug}`}
                className="block rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-emerald-500/60 transition-colors space-y-2"
              >
                <div className="text-xs font-semibold text-emerald-400">{art.category}</div>
                <h3 className="text-base font-semibold text-white">{art.title}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{art.summary}</p>
                <span className="inline-block text-xs font-semibold text-emerald-400 pt-1">Read Full Guide</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
