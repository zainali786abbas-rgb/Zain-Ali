import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, MapPin, RefreshCw, Sparkles } from 'lucide-react';
import { CitySelectorModal } from '../components/CitySelectorModal';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { IntelligenceFeedResponse } from '../types';
import { formatTimestamp } from '../utils/formatters';

export function IntelligenceFeedPage() {
  const { selectedCity } = useCity();
  const { isBookmarked, toggleBookmark, recordView } = usePersonalStore();
  const [feed, setFeed] = useState<IntelligenceFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [sectionFilter, setSectionFilter] = useState('All');

  const loadFeed = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/feed?country=${encodeURIComponent(selectedCity.country)}&city=${encodeURIComponent(selectedCity.name)}`,
      );
      const json = (await res.json()) as IntelligenceFeedResponse;
      setFeed(json);
    } catch {
      setFeed(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recordView({ title: `Intelligence Feed (${selectedCity.country})`, path: '/feed', category: 'Intelligence' });
    void loadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity.country, selectedCity.name]);

  const sections = useMemo(
    () => ['All', ...Array.from(new Set((feed?.items ?? []).map((i) => i.section)))],
    [feed],
  );

  const visibleItems = useMemo(
    () => (sectionFilter === 'All' ? feed?.items ?? [] : (feed?.items ?? []).filter((i) => i.section === sectionFilter)),
    [feed, sectionFilter],
  );

  return (
    <>
      <SeoHead
        title="Personalized Global Intelligence Feed – Daily Life Helper"
        description="Dynamic country & city briefing unifying local weather, national news, gold/fuel rates, currency exchange, emergency alerts, careers, and knowledge of the day."
        path="/feed"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Personalized Country &amp; City Intelligence Feed</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Today&apos;s Briefing · {selectedCity.name}, {selectedCity.country}
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
              Adapts automatically to your active country &amp; city · Synced {formatTimestamp(feed?.lastUpdated)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white hover:border-emerald-500"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              <span>Switch Country / City</span>
            </button>
            <button
              type="button"
              onClick={() => void loadFeed()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Feed</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {sections.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSectionFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                sectionFilter === s
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="h-44 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((card) => {
              const saved = isBookmarked(card.id);
              return (
                <article
                  key={card.id}
                  className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 flex flex-col justify-between space-y-3 hover:border-emerald-500/60 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">{card.section}</span>
                      {card.metric && (
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{card.metric}</span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">{card.title}</h2>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-3">{card.summary}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-zinc-500 truncate tabular-nums">
                      {card.sourceName} · {formatTimestamp(card.timestamp)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          toggleBookmark({
                            id: card.id,
                            type: 'news',
                            title: card.title,
                            subtitle: card.section,
                            url: card.url,
                            isExternal: card.isExternal,
                          })
                        }
                        aria-label={`Save ${card.title}`}
                        className={saved ? 'text-emerald-500' : 'text-slate-400 hover:text-emerald-500'}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-emerald-500' : ''}`} />
                      </button>
                      {card.isExternal ? (
                        <a
                          href={card.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link to={card.url} className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                          Open Hub
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <CitySelectorModal isOpen={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </>
  );
}
