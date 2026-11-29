import { useEffect, useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import type { ProduceItemPrice, ProduceMarketResponse } from '../types';
import { formatInteger, formatNumber, formatTimestamp } from '../utils/formatters';

interface ProduceMarketPanelProps {
  mode: 'vegetables' | 'fruits' | 'both';
  initialData?: ProduceMarketResponse | null;
}

const COUNTRY_CITY_OPTIONS: Record<string, string[]> = {
  Pakistan: [
    'Lahore',
    'Faisalabad',
    'Rawalpindi',
    'Multan',
    'Gujranwala',
    'Sargodha',
    'Sahiwal',
    'Kasur',
    'Okara',
    'RahimYarKhan',
  ],
  'United States': ['New York', 'Chicago', 'Los Angeles'],
  'United Kingdom': ['London', 'Birmingham', 'Manchester'],
  'United Arab Emirates': ['Dubai', 'Abu Dhabi', 'Sharjah'],
  'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam'],
  India: ['Delhi', 'Mumbai', 'Bengaluru'],
};

function ProduceTable({ title, items }: { title: string; items: ProduceItemPrice[] }) {
  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
      <div className="px-5 py-3.5 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[#3B82F6]">{title}</h3>
        <span className="text-xs text-[#FFFFFF]">Wholesale Mandi Rates</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-950/60 text-xs text-[#3B82F6] border-b border-zinc-800">
            <tr>
              <th className="py-3 px-4 font-bold">Item</th>
              <th className="py-3 px-4 font-bold">Wholesale Unit</th>
              <th className="py-3 px-4 font-bold text-right">Min</th>
              <th className="py-3 px-4 font-bold text-right">Max</th>
              <th className="py-3 px-4 font-bold text-right">FQP / Avg</th>
              <th className="py-3 px-4 font-bold text-right">Est. Per Kg</th>
              <th className="py-3 px-4 font-bold text-right">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 font-mono tabular-nums text-[#FFFFFF]">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-zinc-950/40">
                <td className="py-3 px-4 font-sans font-semibold text-[#FFFFFF]">
                  {item.name}
                  <div className="text-[11px] font-normal text-[#FFFFFF]">
                    {item.city}, {item.country} · {item.dateLabel}
                  </div>
                </td>
                <td className="py-3 px-4 font-sans text-xs text-[#FFFFFF]">{item.unit}</td>
                <td className="py-3 px-4 text-right text-[#FFFFFF]">
                  {item.minPrice !== null ? `${item.currency} ${formatInteger(item.minPrice)}` : '—'}
                </td>
                <td className="py-3 px-4 text-right text-[#FFFFFF]">
                  {item.maxPrice !== null ? `${item.currency} ${formatInteger(item.maxPrice)}` : '—'}
                </td>
                <td className="py-3 px-4 text-right font-semibold text-[#FFFFFF]">
                  {item.fqpPrice !== null ? `${item.currency} ${formatInteger(item.fqpPrice)}` : 'Unavailable'}
                </td>
                <td className="py-3 px-4 text-right font-bold text-[#22C55E]">
                  {item.perKgEstimate !== null
                    ? `${item.currency} ${formatNumber(item.perKgEstimate, 1)}/kg`
                    : item.fqpPrice !== null
                      ? `${item.currency} ${formatInteger(item.fqpPrice)}`
                      : 'Seasonal / N/A'}
                </td>
                <td className="py-3 px-4 text-right font-sans">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82F6] hover:text-[#22C55E] hover:underline"
                  >
                    <span>AMIS</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProduceMarketPanel({ mode, initialData }: ProduceMarketPanelProps) {
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Lahore');
  const [produce, setProduce] = useState<ProduceMarketResponse | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(
      `/api/markets/produce?country=${encodeURIComponent(country)}&city=${encodeURIComponent(city)}`,
    )
      .then((r) => r.json())
      .then((d: ProduceMarketResponse) => {
        if (!active) return;
        setProduce(d);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [country, city]);

  const cityChoices = COUNTRY_CITY_OPTIONS[country] ?? ['Lahore'];

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const nextCities = COUNTRY_CITY_OPTIONS[nextCountry] ?? ['Lahore'];
    setCity(nextCities[0]);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B82F6]">
            <MapPin className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Country &amp; City Wholesale Mandi Selector</span>
          </div>
          <p className="text-xs text-[#FFFFFF] max-w-2xl">
            {produce?.notice ||
              'Select a country and city to review verified wholesale auction market rates. Retail shop prices may vary by transport and vendor margin.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={country}
            onChange={(e) => handleCountryChange(e.target.value)}
            aria-label="Select produce market country"
            className="px-3 py-2 text-xs font-medium text-[#FFFFFF] bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            {Object.keys(COUNTRY_CITY_OPTIONS).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Select produce market city"
            className="px-3 py-2 text-xs font-medium text-[#FFFFFF] bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            {cityChoices.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-sm text-[#FFFFFF]">
          Fetching verified mandi auction prices for {city}, {country}...
        </div>
      ) : produce && produce.dataMode === 'unavailable' ? (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-2 text-sm text-[#FFFFFF]">
          <div className="font-bold text-[#EF4444]">
            Data temporarily unavailable for {city}, {country}
          </div>
          <p className="text-xs text-[#FFFFFF] leading-relaxed">
            {produce.sourceSummary}. Switch Country back to <strong className="text-[#22C55E]">Pakistan</strong> to browse live daily official wholesale auction tables from Lahore, Faisalabad, Rawalpindi, Multan, Gujranwala, Sargodha, and Sahiwal.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {(mode === 'vegetables' || mode === 'both') && produce?.vegetables && (
            <ProduceTable
              title={`Vegetable Market — ${produce.city}, ${produce.country}`}
              items={produce.vegetables}
            />
          )}
          {(mode === 'fruits' || mode === 'both') && produce?.fruits && (
            <ProduceTable
              title={`Fruit Market — ${produce.city}, ${produce.country}`}
              items={produce.fruits}
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFFFFF]">
        <span>{produce?.sourceSummary || 'AMIS Punjab Official Wholesale Mandi'}</span>
        <span className="tabular-nums">Updated: {formatTimestamp(produce?.lastUpdated)}</span>
      </div>
    </div>
  );
}
