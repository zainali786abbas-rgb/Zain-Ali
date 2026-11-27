import { useEffect, useState } from 'react';
import { Film, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NewsCard } from '../components/cards/NewsCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import type { NewsResponse } from '../types';
import { formatDataModeLabel, formatShortDate, formatTimestamp } from '../utils/formatters';

export function EntertainmentPage() {
  const [data, setData] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEntertainment = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/news?category=Entertainment');
      setData((await res.json()) as NewsResponse);
    } catch {
      setData({
        items: [],
        sourceSummary: 'BBC Entertainment & Arts RSS',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntertainment();
  }, []);

  const profiles = ARTICLES.filter((a) => a.category === 'Celebrity Profiles');

  return (
    <>
      <SeoHead
        title="Celebrity News, Interviews & Entertainment – Daily Life Helper"
        description="Read verified international film, television, music, and celebrity stories from reputable publishers alongside clearly labeled editorial career profiles."
        path="/entertainment"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>Entertainment, Film, Music &amp; Celebrity Coverage</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              Celebrity Interviews, Cinema &amp; Culture Updates
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Curated actor, music, film, and television reporting linked directly to original publisher interviews—paired with transparently labeled editorial career essays.
            </p>
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs text-zinc-300">
              <strong className="text-white">Attribution Policy:</strong> Direct celebrity interviews link straight to BBC Entertainment &amp; Arts and named publishers. Original industry essays on Daily Life Helper are clearly labeled as Editorial Career Profiles with zero invented quotes.
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-zinc-400 tabular-nums">
              <span>
                {data?.sourceSummary ?? 'BBC Entertainment & Arts'} · {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated:{' '}
                {formatTimestamp(data?.lastUpdated)}
              </span>
              <button
                type="button"
                onClick={loadEntertainment}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Feed</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-black">
            <ImageWithFallback
              src="/src/assets/images/poster_entertainment_stage_1795784134266.jpg"
              alt="Stage auditorium spotlight and studio microphone"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-bold text-white">Latest Verified Entertainment &amp; Interview Stories</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : data?.items.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
              Live entertainment RSS items are currently unreachable. Please refresh shortly.
            </div>
          )}
        </section>

        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div>
            <h2 className="font-serif text-2xl font-bold text-white">Original Editorial Career Profiles</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Clearly labeled editorial essays examining career craft and industry milestones (not direct interviews).
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profiles.map((p) => (
              <Link
                key={p.slug}
                to={`/articles/${p.slug}`}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 hover:border-emerald-500/60 transition-colors space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="font-semibold text-emerald-400">Editorial Career Profile</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(p.updatedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.readingTime}</span>
                </div>
                <h3 className="text-lg font-semibold text-white">{p.title}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{p.summary}</p>
                <span className="inline-block text-sm font-semibold text-emerald-400 pt-1">Read Editorial Profile</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
