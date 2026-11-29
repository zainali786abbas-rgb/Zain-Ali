import { useEffect, useState } from 'react';
import { Film, PlayCircle, RefreshCw } from 'lucide-react';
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
  const [mediaFilter, setMediaFilter] = useState<'all' | 'video'>('all');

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
  const allItems = data?.items ?? [];
  const videoCount = allItems.filter((item) => item.videoStatus === 'available').length;
  const visibleItems =
    mediaFilter === 'video' ? allItems.filter((item) => item.videoStatus === 'available') : allItems;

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
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B82F6]">
              <Film className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <span>Entertainment, Film, Music &amp; Celebrity Coverage</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
              Celebrity Interviews, Cinema &amp; Culture Updates
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
              Curated actor, music, film, and television reporting linked directly to original publisher interviews—paired with transparently labeled editorial career essays.
            </p>
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs text-[#FFFFFF]">
              <strong className="text-[#3B82F6]">Attribution Policy:</strong> Direct celebrity interviews link straight to BBC Entertainment &amp; Arts and named publishers. Original industry essays on Daily Life Helper are clearly labeled as Editorial Career Profiles with zero invented quotes.
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#FFFFFF] tabular-nums">
              <span>
                {data?.sourceSummary ?? 'BBC Entertainment & Arts'} · {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated:{' '}
                {formatTimestamp(data?.lastUpdated)}
              </span>
              <button
                type="button"
                onClick={loadEntertainment}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg"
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Latest Verified Entertainment &amp; Interview Stories
            </h2>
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
                All Updates ({allItems.length})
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
                <span>Playable Interviews &amp; Clips ({videoCount})</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : visibleItems.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleItems.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-[#EF4444]">
              {mediaFilter === 'video'
                ? 'No playable video clips matched right now; switch to All Updates to read full publisher stories.'
                : 'Live entertainment RSS items are currently unreachable. Please refresh shortly.'}
            </div>
          )}
        </section>

        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">Original Editorial Career Profiles</h2>
            <p className="text-xs text-[#FFFFFF] mt-1">
              Clearly labeled editorial essays examining career craft and industry milestones (not direct interviews).
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profiles.map((p) => (
              <Link
                key={p.slug}
                to={`/articles/${p.slug}`}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 hover:border-[#22C55E]/60 transition-colors space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs text-[#FFFFFF]">
                  <span className="font-semibold text-[#22C55E]">Editorial Career Profile</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(p.updatedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.readingTime}</span>
                </div>
                <h3 className="text-lg font-bold text-[#3B82F6]">{p.title}</h3>
                <p className="text-sm text-[#FFFFFF] leading-relaxed">{p.summary}</p>
                <span className="inline-block text-sm font-semibold text-[#22C55E] pt-1">Read Editorial Profile</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
