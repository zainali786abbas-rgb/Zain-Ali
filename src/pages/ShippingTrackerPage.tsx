import { useEffect, useMemo, useState } from 'react';
import { Anchor, ExternalLink, MapPin, Newspaper, Search, ShieldAlert, Ship, X } from 'lucide-react';
import { OpenStreetMapEmbed } from '../components/OpenStreetMapEmbed';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { NewsItem, ShippingPortItem } from '../types';
import { formatTimestamp } from '../utils/formatters';

interface ShippingState {
  aisConfigured: boolean;
  maritimeNews: NewsItem[];
  majorPorts: ShippingPortItem[];
  carrierPortals: Array<{ name: string; url: string }>;
  lastUpdated: string;
}

export function ShippingTrackerPage() {
  const { recordView } = usePersonalStore();
  const [data, setData] = useState<ShippingState | null>(null);
  const [loading, setLoading] = useState(true);
  const [portQuery, setPortQuery] = useState('');
  const [selectedPort, setSelectedPort] = useState<ShippingPortItem | null>(null);

  useEffect(() => {
    recordView({ title: 'Shipping & Cargo Tracker', path: '/shipping', category: 'Trackers' });
    fetch('/api/shipping')
      .then((r) => r.json())
      .then((json: ShippingState) => {
        setData(json);
        if (json?.majorPorts?.length) {
          setSelectedPort(json.majorPorts[0]);
        }
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [recordView]);

  const filteredPorts = useMemo(() => {
    const ports = data?.majorPorts ?? [];
    const q = portQuery.trim().toLowerCase();
    if (!q) return ports;
    return ports.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q),
    );
  }, [data?.majorPorts, portQuery]);

  return (
    <>
      <SeoHead
        title="Shipping, Ports & Container Cargo Tracking Directory | Daily Life Helper"
        description="Explore major Pakistan and global maritime ports, interactive OpenStreetMap port maps, live maritime logistics news, and official container carrier portals."
        path="/shipping"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold text-[#3B82F6] mb-1">
            Shipping, Ports &amp; Maritime Trade
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] flex items-center gap-2.5">
            <Ship className="w-8 h-8 text-[#22C55E] shrink-0" aria-hidden="true" />
            <span>Global Maritime Ports &amp; Container Cargo Portals</span>
          </h1>
          <p className="text-xs text-[#FFFFFF] mt-1.5 tabular-nums">
            Last synced: {formatTimestamp(data?.lastUpdated)}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex items-start gap-3 text-xs text-[#FFFFFF]">
          <ShieldAlert
            className={`w-4 h-4 shrink-0 mt-0.5 ${data?.aisConfigured ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}
            aria-hidden="true"
          />
          <span>
            {data?.aisConfigured
              ? 'AIS maritime stream credentials detected.'
              : 'Honest Data Notice: Live real-time vessel AIS GPS coordinates require a paid AISStream or MarineTraffic key (AISSTREAM_API_KEY / MARINETRAFFIC_API_KEY). Zero fake ship positions are fabricated; inspect real port coordinates via OpenStreetMap or open official port authorities and carrier container portals below.'}
          </span>
        </div>

        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6] flex items-center gap-2">
              <Anchor className="w-5 h-5 text-[#22C55E]" aria-hidden="true" />
              <span>Major Maritime Ports &amp; Gateways</span>
            </h2>
            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={portQuery}
                onChange={(e) => setPortQuery(e.target.value)}
                placeholder="Filter port name, country, UN/LOCODE..."
                aria-label="Filter maritime ports"
                className="w-full pl-8 pr-8 py-2 text-xs text-[#FFFFFF] bg-zinc-900 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65"
              />
              {portQuery && (
                <button
                  type="button"
                  onClick={() => setPortQuery('')}
                  aria-label="Clear port filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#EF4444]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredPorts.map((port) => {
              const active = selectedPort?.code === port.code;
              return (
                <div
                  key={port.code}
                  className={`rounded-xl bg-zinc-900 border p-4 flex flex-col justify-between space-y-3 transition-colors ${
                    active ? 'border-[#22C55E]' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#22C55E] font-semibold">
                      <span>{port.code}</span>
                      <span>{port.country}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#3B82F6] mt-1">{port.name}</h3>
                    <p className="text-xs text-[#FFFFFF] mt-1">{port.role}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedPort(port)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        active ? 'text-[#22C55E]' : 'text-[#3B82F6] hover:text-[#22C55E]'
                      }`}
                    >
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{active ? 'Viewing Map' : 'View Port Map'}</span>
                    </button>
                    <a
                      href={port.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedPort && (
            <div className="pt-2">
              <OpenStreetMapEmbed
                lat={selectedPort.lat}
                lon={selectedPort.lon}
                label={`${selectedPort.name} (${selectedPort.code})`}
                zoom={12}
                heightClass="h-72 sm:h-80"
              />
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
            Official Container &amp; Bill of Lading Tracking Portals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.carrierPortals ?? []).map((c) => (
              <a
                key={c.name}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] flex items-center justify-between text-sm font-semibold text-[#FFFFFF]"
              >
                <span>{c.name}</span>
                <ExternalLink className="w-4 h-4 text-[#22C55E] shrink-0" />
              </a>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#22C55E] flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-[#22C55E]" aria-hidden="true" />
            <span>Verified Maritime &amp; Trade Logistics Headlines</span>
          </h2>
          {loading ? (
            <div className="text-xs text-[#FFFFFF]">Checking business, world &amp; energy news feeds...</div>
          ) : (data?.maritimeNews.length ?? 0) === 0 ? (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 text-xs text-[#FFFFFF]">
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
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] space-y-1.5"
                >
                  <div className="text-xs text-[#22C55E] font-semibold">
                    {n.sourceName} · {formatTimestamp(n.publishedAt)}
                  </div>
                  <div className="text-sm font-bold text-[#3B82F6]">{n.title}</div>
                  <p className="text-xs text-[#FFFFFF] line-clamp-2">{n.summary}</p>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
