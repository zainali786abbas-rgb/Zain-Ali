import { FormEvent, useEffect, useState } from 'react';
import { Plane, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { FlightsResponse } from '../types';
import { formatTimestamp } from '../utils/formatters';

const REGIONS = ['Pakistan', 'UAE & Gulf', 'United Kingdom', 'United States', 'Germany'];

export function FlightTrackerPage() {
  const { recordView } = usePersonalStore();
  const [region, setRegion] = useState('Pakistan');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<FlightsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadFlights = async (reg = region, q = query) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/flights?region=${encodeURIComponent(reg)}&q=${encodeURIComponent(q)}`);
      const json = (await res.json()) as FlightsResponse;
      setData(json);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recordView({ title: 'Live Flight Tracker', path: '/flights', category: 'Trackers' });
    void loadFlights('Pakistan', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordView]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void loadFlights(region, query);
  };

  return (
    <>
      <SeoHead
        title="Live Flight Tracker – Airborne ADS-B Radar & Callsign Search | Daily Life Helper"
        description="Track live airborne commercial & regional flights via community ADS-B radar (callsign, aircraft type, altitude, speed, coordinates) across Pakistan, UAE, UK, USA, and Europe."
        path="/flights"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Live Flight &amp; Aviation Tracker
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Plane className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Live Airborne ADS-B Flight Radar</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
              Source: {data?.sourceName || 'adsb.lol Live ADS-B Network'} · Synced {formatTimestamp(data?.lastUpdated)}
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
            <select
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                void loadFlights(e.target.value, query);
              }}
              aria-label="Select airspace region"
              className="px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-zinc-900 rounded-lg border border-slate-300 dark:border-zinc-700"
            >
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Callsign e.g. PIA709, UAE1..."
                className="pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-zinc-900 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Track</span>
            </button>
          </form>
        </div>

        {data?.notice && (
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-zinc-300">
            <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{data.notice}</span>
          </div>
        )}

        {data?.scheduledInfo && (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-500/40 p-5 space-y-2">
            <div className="text-xs font-semibold text-emerald-500">Scheduled Airline Status (AviationStack)</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {data.scheduledInfo.airline} · Flight {data.scheduledInfo.flightIata} ({data.scheduledInfo.status})
            </div>
            <div className="text-xs text-slate-600 dark:text-zinc-300">
              {data.scheduledInfo.departureAirport} &rarr; {data.scheduledInfo.arrivalAirport}
              {typeof data.scheduledInfo.delayMinutes === 'number' ? ` · Delay: ${data.scheduledInfo.delayMinutes} min` : ''}
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400">
                  <th className="py-3 px-4">Callsign</th>
                  <th className="py-3 px-4">Hex / Reg</th>
                  <th className="py-3 px-4">Aircraft</th>
                  <th className="py-3 px-4">Altitude</th>
                  <th className="py-3 px-4">Ground Speed</th>
                  <th className="py-3 px-4">Heading</th>
                  <th className="py-3 px-4">Coordinates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 font-mono tabular-nums">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center font-sans text-slate-500 dark:text-zinc-400">
                      Scanning live ADS-B transponder positions...
                    </td>
                  </tr>
                ) : (data?.aircraft.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center font-sans text-slate-500 dark:text-zinc-400">
                      No airborne aircraft returned for this region or callsign query right now.
                    </td>
                  </tr>
                ) : (
                  data?.aircraft.map((ac) => (
                    <tr key={ac.hex} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40">
                      <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">{ac.callsign}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-zinc-300">
                        {ac.hex.toUpperCase()} {ac.registration ? `· ${ac.registration}` : ''}
                      </td>
                      <td className="py-3 px-4">{ac.aircraftType || '--'}</td>
                      <td className="py-3 px-4">{ac.altitudeFt !== null ? `${ac.altitudeFt.toLocaleString('en-US')} ft` : '--'}</td>
                      <td className="py-3 px-4">{ac.groundSpeedKts !== null ? `${ac.groundSpeedKts} kts` : '--'}</td>
                      <td className="py-3 px-4">{ac.headingDeg !== null ? `${ac.headingDeg}°` : '--'}</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-zinc-400">
                        {ac.lat !== null && ac.lon !== null ? `${ac.lat}, ${ac.lon}` : '--'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
