import { useEffect, useState } from 'react';
import { Anchor, ExternalLink, Newspaper, ShieldAlert, Ship } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { NewsItem } from '../types';
import { formatTimestamp } from '../utils/formatters';

interface ShippingState {
  aisConfigured: boolean;
  maritimeNews: NewsItem[];
  majorPorts: Array<{ name: string; country: string; code: string; role: string; url: string }>;
  carrierPortals: Array<{ name: string; url: string }>;
  lastUpdated: string;
}

export function ShippingTrackerPage() {
  const { recordView } = usePersonalStore();
  const [data, setData] = useState<ShippingState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordView({ title: 'Shipping & Cargo Tracker', path: '/shipping', category: 'Trackers' });
    fetch('/api/shipping')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [recordView]);

  return (
    <>
      <SeoHead
        title="Shipping, Ports & Container Cargo Tracking Directory | Daily Life Helper"
        description="Explore major Pakistan and global maritime ports, live maritime logistics news, and official container carrier portals."
        path="/shipping"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
            Shipping, Ports &amp; Maritime Trade
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Ship className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Global Maritime Ports &amp; Container Cargo Portals</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
            Last synced: {formatTimestamp(data?.lastUpdated)}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-zinc-300">
          <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {data?.aisConfigured
              ? 'AIS maritime stream credentials detected.'
              : 'Honest Data Notice: Live real-time vessel AIS GPS coordinates require a paid AISStream or MarineTraffic key (AISSTREAM_API_KEY / MARINETRAFFIC_API_KEY). Zero fake ship positions are fabricated; use official port authorities and carrier container tracking links below.'}
          </span>
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Anchor className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            <span>Major Maritime Ports &amp; Gateways</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.majorPorts ?? []).map((port) => (
              <div key={port.code} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-600 dark:text-emerald-400">
                    <span>{port.code}</span>
                    <span>{port.country}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{port.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">{port.role}</p>
                </div>
                <a
                  href={port.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>Port Authority Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Official Container &amp; Bill of Lading Tracking Portals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.carrierPortals ?? []).map((c) => (
              <a
                key={c.name}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white"
              >
                <span>{c.name}</span>
                <ExternalLink className="w-4 h-4 text-emerald-500 shrink-0" />
              </a>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            <span>Verified Maritime &amp; Trade Logistics Headlines</span>
          </h2>
          {loading ? (
            <div className="text-xs text-slate-500 dark:text-zinc-400">Checking business &amp; freight news feeds...</div>
          ) : (data?.maritimeNews.length ?? 0) === 0 ? (
            <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 text-xs text-slate-500 dark:text-zinc-400">
              No specific maritime shipping headlines in the current RSS cycle. Check Business News for broader supply-chain coverage.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data?.maritimeNews.map((n) => (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500 space-y-1.5"
                >
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    {n.sourceName} · {formatTimestamp(n.publishedAt)}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">{n.summary}</p>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
