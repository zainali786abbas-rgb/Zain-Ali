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
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B82F6] mb-1">
              <TrendingUp className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <span>Real-Time Multi-Sector Discovery</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              Trending Around the World
            </h1>
            <p className="text-sm text-[#FFFFFF] mt-1.5 max-w-3xl">
              Automatically surfaced from live market price swings, recent reputable headlines, seismic alerts, and active international sports scoreboards.
            </p>
            <p className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
              {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Last synced: {formatTimestamp(data?.lastUpdated)}
            </p>
          </div>

          <button
            type="button"
            onClick={loadTrending}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors self-start md:self-auto"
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
                  ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                  : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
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
            <p className="text-base font-semibold text-[#EF4444]">Trending Feeds Currently Unavailable</p>
            <p className="text-sm text-[#FFFFFF] mt-1">Try refreshing or exploring Markets and News directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-[#22C55E]/60 transition-colors"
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
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FFFFFF] mb-2">
                      <span className="font-bold text-[#22C55E]">{item.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#EF4444] font-semibold">{item.indicator}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.marketOrCountry}</span>
                    </div>
                    <h2 className="text-base font-bold text-[#3B82F6] leading-snug">{item.title}</h2>
                    <p className="text-sm text-[#FFFFFF] mt-2 line-clamp-3 leading-relaxed">{item.explanation}</p>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#FFFFFF] tabular-nums">
                      <span className="truncate pr-2">{item.sourceName}</span>
                      <span className="shrink-0">{formatTimestamp(item.publishedAt)}</span>
                    </div>
                    {item.isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={item.url}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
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
