import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, RefreshCw, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import type { TrendingResponse } from '../types';
import { formatDataModeLabel, formatTimestamp } from '../utils/formatters';

export function TrendingPage() {
  const [data, setData] = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState('All');

  const loadTrending = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/trending');
      setData((await res.json()) as TrendingResponse);
    } catch {
      setData({ items: [], lastUpdated: new Date().toISOString(), dataMode: 'unavailable' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrending();
  }, []);

  const topics = useMemo(() => {
    const unique = Array.from(new Set((data?.items ?? []).map((i) => i.topic)));
    return ['All', ...unique];
  }, [data]);

  const filtered = useMemo(() => {
    if (!data?.items) return [];
    if (selectedTopic === 'All') return data.items;
    return data.items.filter((i) => i.topic === selectedTopic);
  }, [data, selectedTopic]);

  return (
    <>
      <SeoHead
        title="Trending Around the World – Daily Life Helper"
        description="Explore verified trending developments across stock markets, gold, silver, oil, cryptocurrency, cricket, football, technology, politics, and global events."
        path="/trending"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <span>Real-Time Multi-Sector Discovery</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              Trending Around the World
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5 max-w-3xl">
              Automatically surfaced from live market price swings, recent reputable headlines, seismic alerts, and active international sports scoreboards.
            </p>
            <p className="text-xs text-zinc-500 mt-1 tabular-nums">
              {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Last synced: {formatTimestamp(data?.lastUpdated)}
            </p>
          </div>

          <button
            type="button"
            onClick={loadTrending}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-zinc-900 border border-zinc-700 hover:border-emerald-500 rounded-lg transition-colors self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Trending</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTopic(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedTopic === t
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center">
            <p className="text-base font-semibold text-white">Trending Feeds Currently Unavailable</p>
            <p className="text-sm text-zinc-400 mt-1">Try refreshing or exploring Markets and News directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-emerald-500/60 transition-colors"
              >
                <div className="aspect-[16/9] bg-zinc-950 overflow-hidden">
                  <ImageWithFallback
                    src={item.image}
                    alt={`${item.topic}: ${item.title}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 mb-2">
                      <span className="font-semibold text-emerald-400">{item.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-medium">{item.indicator}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.marketOrCountry}</span>
                    </div>
                    <h2 className="text-base font-semibold text-white leading-snug">{item.title}</h2>
                    <p className="text-sm text-zinc-300 mt-2 line-clamp-3 leading-relaxed">{item.explanation}</p>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
                      <span className="truncate pr-2">{item.sourceName}</span>
                      <span className="shrink-0">{formatTimestamp(item.publishedAt)}</span>
                    </div>
                    {item.isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:underline"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={item.url}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:underline"
                      >
                        <span>View Details</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
