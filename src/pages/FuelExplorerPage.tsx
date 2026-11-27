import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Fuel, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { MarketsResponse } from '../types';
import { formatNumber, formatTimestamp } from '../utils/formatters';

const COUNTRY_FUEL_PORTALS = [
  { country: 'Pakistan', authority: 'OGRA / Pakistan State Oil (PSO)', status: 'Live Scraped Official Rates Below', url: 'https://psopk.com/en/fuels/fuel-prices' },
  { country: 'United States', authority: 'U.S. EIA Weekly Retail Gasoline & Diesel', status: 'Official Government Portal', url: 'https://www.eia.gov/petroleum/gasdiesel/' },
  { country: 'United Kingdom', authority: 'CMA Road Fuel Open Data / RAC Fuel Watch', status: 'Official Government Portal', url: 'https://www.gov.uk/government/collections/road-fuel-and-other-petroleum-statistics' },
  { country: 'United Arab Emirates', authority: 'UAE Fuel Price Committee (ADNOC)', status: 'Official Monthly Tariff Portal', url: 'https://www.adnocdistribution.ae/en/personal/fuel/fuel-prices' },
  { country: 'Saudi Arabia', authority: 'Saudi Aramco Retail Fuel Review', status: 'Official Monthly Tariff Portal', url: 'https://www.aramco.com/en' },
  { country: 'India', authority: 'Petroleum Planning & Analysis Cell (PPAC)', status: 'Official Ministry Portal', url: 'https://ppac.gov.in/' },
];

export function FuelExplorerPage() {
  const { recordView } = usePersonalStore();
  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordView({ title: 'Fuel Price Explorer', path: '/fuel-prices', category: 'Markets' });
    fetch('/api/markets')
      .then((r) => r.json())
      .then(setMarkets)
      .catch(() => setMarkets(null))
      .finally(() => setLoading(false));
  }, [recordView]);

  const energyQuotes = (markets?.quotes ?? []).filter((q) => q.category === 'energy' || q.category === 'fuel');

  return (
    <>
      <SeoHead
        title="Fuel Price Explorer – Petrol, Diesel, LPG & Global Oil Benchmarks | Daily Life Helper"
        description="Track official Pakistan PSO petrol, diesel, kerosene, LDO, and LPG rates alongside live Brent Crude, WTI Crude, RBOB Gasoline, ULSD Diesel futures, and global energy portals."
        path="/fuel-prices"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Fuel Price Explorer
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Fuel className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Petrol, Diesel, LPG &amp; Global Energy Benchmarks</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
              Last updated: {formatTimestamp(markets?.lastUpdated)}
            </p>
          </div>
          <Link to="/tools?tool=fuel-cost" className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300">
            Open Fuel Trip Cost Calculator
          </Link>
        </div>

        {/* Pakistan Official PSO Fuel Prices */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Pakistan Regulated Fuel Rates (PSO / OGRA)
          </h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-32 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(markets?.fuelPakistan ?? []).map((f) => (
                <div key={f.id} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 space-y-2">
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{f.region}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{f.name}</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {f.price !== null ? `${f.currency} ${formatNumber(f.price, 2)}` : 'Unavailable'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                    {f.unit} · Effective {f.effectiveDate}
                  </div>
                  <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline">
                    <span>{f.sourceName}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Global Energy & Refined Fuel Futures */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Global Crude &amp; Refined Fuel Futures (ICE / NYMEX)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {energyQuotes.map((q) => (
              <div key={q.symbol} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 space-y-1.5">
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{q.symbol}</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{q.name}</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {q.price !== null ? `$${formatNumber(q.price, q.price < 10 ? 3 : 2)}` : 'Unavailable'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">{q.unit}</div>
              </div>
            ))}
          </div>
        </section>

        {/* International Government Fuel Portals */}
        <section className="space-y-4">
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-zinc-300">
            <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Where live retail pump scrapers are not integrated for a specific country, we link strictly to official national government/energy ministries rather than inventing pump prices.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {COUNTRY_FUEL_PORTALS.map((p) => (
              <a
                key={p.country}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{p.country}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{p.authority}</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{p.status}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-emerald-500 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
