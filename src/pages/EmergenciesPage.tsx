import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import type { EmergenciesResponse } from '../types';
import { formatDataModeLabel, formatTimestamp } from '../utils/formatters';

const REGIONS = ['Worldwide', 'Pakistan', 'Asia', 'Middle East', 'Europe', 'North America', 'South America', 'Africa'];
const TYPES = ['All', 'Earthquake', 'Flood & Storm', 'Cyclone & Weather', 'Wildfire', 'Road & Traffic', 'Railway & Aviation', 'Public Safety'];

export function EmergenciesPage() {
  const [region, setRegion] = useState('Worldwide');
  const [type, setType] = useState('All');
  const [data, setData] = useState<EmergenciesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEmergencies = async (reg: string, t: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (reg !== 'Worldwide') params.set('region', reg);
      if (t !== 'All') params.set('type', t);
      const res = await fetch(`/api/emergencies?${params.toString()}`);
      setData((await res.json()) as EmergenciesResponse);
    } catch {
      setData({
        items: [],
        sourceSummary: 'USGS, GDACS & Verified News Feeds',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: 'Emergency alert feeds are temporarily unreachable.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmergencies(region, type);
  }, [region, type]);

  return (
    <>
      <SeoHead
        title="Pakistan & International Accident & Emergency Updates – Daily Life Helper"
        description="Factual, verified earthquake bulletins, flood alerts, disaster notices, and public safety incident summaries from USGS, GDACS, and official news sources."
        path="/emergencies"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#EF4444]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>Verified Incident &amp; Natural Hazard Monitor</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
              Pakistan &amp; International Accident &amp; Emergency News
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
              Live earthquake measurements from USGS, humanitarian hazard alerts from GDACS (UN/European Commission), and recent safety incidents reported by verified newsrooms.
            </p>
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs text-[#FFFFFF] leading-relaxed">
              <strong className="text-[#3B82F6]">Editorial Accuracy Standard:</strong> We never fabricate incidents, publish graphic photos, or report unverified casualty figures. Developing reports are clearly labeled and older historical events are excluded.
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#FFFFFF] tabular-nums">
              <span>
                Sources: {data?.sourceSummary ?? 'USGS / GDACS / Dawn / BBC'} ·{' '}
                {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated: {formatTimestamp(data?.lastUpdated)}
              </span>
              <button
                type="button"
                onClick={() => loadEmergencies(region, type)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-md"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Alerts</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] bg-black">
            <ImageWithFallback
              src="/src/assets/images/poster_emergency_radar_1795784136007.jpg"
              alt="Illustrative seismic and meteorological radar visualization"
              eager
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 right-3 px-2.5 py-1 text-[11px] font-medium text-[#FFFFFF] bg-black/85 border border-zinc-700 rounded">
              Illustrative Radar &amp; Seismic Graphic
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  type === t
                    ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                    : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="emergency-region" className="text-xs text-[#FFFFFF]">
              Region:
            </label>
            <select
              id="emergency-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="px-3 py-1.5 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-48 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : data?.items.length === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-[#3B82F6]">No Active Incidents Matching Current Filters</p>
            <p className="text-sm text-[#FFFFFF]">
              {data.error ?? 'Try switching Region to Worldwide or selecting All incident types.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data?.items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FFFFFF]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#EF4444]">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.incidentType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#22C55E] font-semibold">{item.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>Severity: {item.severity}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#EF4444] leading-snug">{item.title}</h2>
                  <p className="text-sm text-[#FFFFFF] leading-relaxed">{item.summary}</p>
                </div>

                <div className="pt-3 border-t border-zinc-800 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[#FFFFFF] tabular-nums">
                    <span>
                      Location: <strong className="text-[#3B82F6]">{item.location}</strong> ({item.country})
                    </span>
                    <span>Recorded: {formatTimestamp(item.publishedAt)}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#FFFFFF]">Authority / Source: {item.sourceName}</span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
                    >
                      <span>Official Bulletin / Report</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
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
