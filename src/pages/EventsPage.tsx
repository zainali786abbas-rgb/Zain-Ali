import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ExternalLink, Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { GlobalEventItem } from '../types';

const COUNTRY_OPTIONS = [
  { code: 'ALL', label: 'All Countries & Global' },
  { code: 'PK', label: 'Pakistan' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'AE', label: 'United Arab Emirates' },
  { code: 'SA', label: 'Saudi Arabia' },
  { code: 'IN', label: 'India' },
  { code: 'CA', label: 'Canada' },
  { code: 'AU', label: 'Australia' },
  { code: 'DE', label: 'Germany' },
];

const CATEGORIES = ['All', 'Public Holiday', 'International Day', 'Tech & Science'];

export function EventsPage() {
  const { recordView } = usePersonalStore();
  const [country, setCountry] = useState('ALL');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [events, setEvents] = useState<GlobalEventItem[]>([]);
  const [sourceSummary, setSourceSummary] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordView({ title: 'Global Events & Calendar', path: '/events', category: 'Calendar' });
  }, [recordView]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/events?country=${encodeURIComponent(country)}&year=${new Date().getFullYear()}`)
      .then((r) => r.json())
      .then((d) => {
        setEvents(Array.isArray(d.events) ? d.events : []);
        setSourceSummary(d.sourceSummary || '');
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [country]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (category !== 'All' && ev.category !== category) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.country.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q)
      );
    });
  }, [events, category, query]);

  return (
    <>
      <SeoHead
        title="Global Events, Public Holidays & International Calendar | Daily Life Helper"
        description="Browse live Nager.Date public holidays, UN international observance days, Pakistan gazetted holidays, and global tech/science summits."
        path="/events"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Global Events &amp; Calendar
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <CalendarDays className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Public Holidays, UN Days &amp; Global Summits</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5">
              Sources: {sourceSummary || 'Nager.Date Public Holiday API + UN Observances + Pakistan Cabinet Division'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter events by country"
              className="px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-zinc-900 rounded-lg border border-slate-300 dark:border-zinc-700"
            >
              {COUNTRY_OPTIONS.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search holidays or events..."
                className="pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-zinc-900 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-36 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
            No matching holidays or global events found for this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((ev) => (
              <article
                key={ev.id}
                className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{ev.category}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{ev.date}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">{ev.title}</h2>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">{ev.country}</div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{ev.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-500">
                  <span>{ev.sourceName}</span>
                  <a
                    href={ev.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold"
                  >
                    <span>Official Calendar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
