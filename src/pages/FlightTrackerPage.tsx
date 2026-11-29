import { FormEvent, useEffect, useState } from 'react';
import { MapPin, Plane, RefreshCw, Search, ShieldAlert, X } from 'lucide-react';
import { OpenStreetMapEmbed } from '../components/OpenStreetMapEmbed';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { FlightsResponse, LiveFlightState } from '../types';
import { formatTimestamp } from '../utils/formatters';

const REGIONS = ['Pakistan', 'UAE & Gulf', 'United Kingdom', 'United States', 'Germany'];

export function FlightTrackerPage() {
  const { recordView } = usePersonalStore();
  const [region, setRegion] = useState('Pakistan');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<FlightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAircraft, setSelectedAircraft] = useState<LiveFlightState | null>(null);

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

  useEffect(() => {
    if (!selectedAircraft) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAircraft(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedAircraft]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void loadFlights(region, query);
  };

  return (
    <>
      <SeoHead
        title="Live Flight Tracker – Airborne ADS-B Radar & Callsign Search | Daily Life Helper"
        description="Track live airborne commercial & regional flights via community ADS-B radar (callsign, aircraft type, altitude, speed, coordinates, interactive map) across Pakistan, UAE, UK, USA, and Europe."
        path="/flights"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#3B82F6] mb-1">
              Live Flight &amp; Aviation Tracker
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] flex items-center gap-2.5">
              <Plane className="w-8 h-8 text-[#22C55E] shrink-0" aria-hidden="true" />
              <span>Live Airborne ADS-B Flight Radar</span>
            </h1>
            <p className="text-xs text-[#FFFFFF] mt-1.5 tabular-nums">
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
              className="px-3 py-2 text-xs text-[#FFFFFF] bg-zinc-900 rounded-lg border border-zinc-700"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Callsign e.g. PIA709, UAE1..."
                aria-label="Search flight callsign"
                className="pl-8 pr-3 py-2 text-xs text-[#FFFFFF] bg-zinc-900 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Track</span>
            </button>
          </form>
        </div>

        {data?.notice && (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex items-start gap-3 text-xs text-[#FFFFFF]">
            <ShieldAlert
              className={`w-4 h-4 shrink-0 mt-0.5 ${data.aviationStackConfigured ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}
              aria-hidden="true"
            />
            <span>{data.notice}</span>
          </div>
        )}

        {data?.scheduledInfo && (
          <div className="rounded-2xl bg-zinc-900 border border-[#22C55E]/50 p-5 space-y-2">
            <div className="text-xs font-bold text-[#22C55E]">Scheduled Airline Status (AviationStack)</div>
            <div className="text-lg font-bold text-[#3B82F6]">
              {data.scheduledInfo.airline} · Flight {data.scheduledInfo.flightIata} ({data.scheduledInfo.status})
            </div>
            <div className="text-xs text-[#FFFFFF]">
              {data.scheduledInfo.departureAirport} &rarr; {data.scheduledInfo.arrivalAirport}
              {typeof data.scheduledInfo.delayMinutes === 'number'
                ? ` · Delay: ${data.scheduledInfo.delayMinutes} min`
                : ''}
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-zinc-800 bg-zinc-950 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFFFFF]">
            <span>
              Click any aircraft row to open full ADS-B telemetry and live OpenStreetMap position.
            </span>
            <span className="font-mono text-[#22C55E] tabular-nums">
              {data?.aircraft.length ?? 0} airborne transponder{(data?.aircraft.length ?? 0) === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950 text-[#3B82F6]">
                  <th className="py-3 px-4 font-semibold">Callsign</th>
                  <th className="py-3 px-4 font-semibold">Hex / Reg</th>
                  <th className="py-3 px-4 font-semibold">Aircraft</th>
                  <th className="py-3 px-4 font-semibold">Altitude</th>
                  <th className="py-3 px-4 font-semibold">Ground Speed</th>
                  <th className="py-3 px-4 font-semibold">Heading</th>
                  <th className="py-3 px-4 font-semibold">Position &amp; Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 font-mono tabular-nums text-[#FFFFFF]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center font-sans text-[#FFFFFF]">
                      Scanning live ADS-B transponder positions...
                    </td>
                  </tr>
                ) : (data?.aircraft.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center font-sans text-[#EF4444]">
                      No airborne aircraft returned for this region or callsign query right now.
                    </td>
                  </tr>
                ) : (
                  data?.aircraft.map((ac) => (
                    <tr
                      key={ac.hex}
                      onClick={() => setSelectedAircraft(ac)}
                      className="hover:bg-zinc-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-bold text-[#22C55E]">{ac.callsign}</td>
                      <td className="py-3 px-4 text-[#FFFFFF]">
                        {ac.hex.toUpperCase()} {ac.registration ? `· ${ac.registration}` : ''}
                      </td>
                      <td className="py-3 px-4">{ac.aircraftType || '--'}</td>
                      <td className="py-3 px-4">
                        {ac.altitudeFt !== null ? `${ac.altitudeFt.toLocaleString('en-US')} ft` : '--'}
                      </td>
                      <td className="py-3 px-4">{ac.groundSpeedKts !== null ? `${ac.groundSpeedKts} kts` : '--'}</td>
                      <td className="py-3 px-4">{ac.headingDeg !== null ? `${ac.headingDeg}°` : '--'}</td>
                      <td className="py-3 px-4 text-[#FFFFFF]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAircraft(ac);
                          }}
                          className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#3B82F6] hover:text-[#22C55E]"
                        >
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {ac.lat !== null && ac.lon !== null ? `${ac.lat}, ${ac.lon}` : 'Inspect Telemetry'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedAircraft && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Flight telemetry for ${selectedAircraft.callsign}`}
          onClick={() => setSelectedAircraft(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-zinc-900 border border-zinc-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#3B82F6]">
                  {selectedAircraft.regionLabel} · ICAO Hex {selectedAircraft.hex.toUpperCase()}
                </div>
                <h2 className="text-xl font-bold text-[#22C55E]">
                  Flight {selectedAircraft.callsign}{' '}
                  {selectedAircraft.registration ? `(${selectedAircraft.registration})` : ''}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAircraft(null)}
                aria-label="Close aircraft telemetry"
                className="p-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444] hover:text-[#EF4444]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="text-[#FFFFFF]">Aircraft Type</div>
                  <div className="font-mono font-bold text-[#3B82F6] mt-1">
                    {selectedAircraft.aircraftType || 'Unknown'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="text-[#FFFFFF]">Altitude</div>
                  <div className="font-mono font-bold text-[#22C55E] mt-1 tabular-nums">
                    {selectedAircraft.altitudeFt !== null
                      ? `${selectedAircraft.altitudeFt.toLocaleString('en-US')} ft`
                      : 'Unavailable'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="text-[#FFFFFF]">Ground Speed</div>
                  <div className="font-mono font-bold text-[#FFFFFF] mt-1 tabular-nums">
                    {selectedAircraft.groundSpeedKts !== null ? `${selectedAircraft.groundSpeedKts} kts` : 'N/A'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="text-[#FFFFFF]">Track / Squawk</div>
                  <div className="font-mono font-bold text-[#FFFFFF] mt-1 tabular-nums">
                    {selectedAircraft.headingDeg !== null ? `${selectedAircraft.headingDeg}°` : 'N/A'}
                    {selectedAircraft.squawk ? ` · ${selectedAircraft.squawk}` : ''}
                  </div>
                </div>
              </div>

              {selectedAircraft.lat !== null && selectedAircraft.lon !== null ? (
                <OpenStreetMapEmbed
                  lat={selectedAircraft.lat}
                  lon={selectedAircraft.lon}
                  label={`Flight ${selectedAircraft.callsign} ADS-B Position`}
                  zoom={8}
                  heightClass="h-64 sm:h-72"
                />
              ) : (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 text-xs text-[#EF4444]">
                  This ADS-B transponder packet did not broadcast geographic coordinates in the current cycle.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
