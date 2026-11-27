import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Download, PieChart, Share2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { MarketsResponse, WeatherResponse } from '../types';
import { formatInteger, formatNumber, formatTimestamp } from '../utils/formatters';

interface InfographicSpec {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  bars: Array<{ label: string; value: number; display: string }>;
  source: string;
  updatedAt: string;
}

const INFOGRAPHIC_CATEGORIES = [
  'All',
  'Financial Infographics',
  'Gold & Commodity Charts',
  'Economy Explainers',
  'Weather Infographics',
  'Energy & Fuel Charts',
  'Agriculture Infographics',
  'Stock Market Comparisons',
  'Currency Exchange Comparisons',
  'Country Comparison Posters',
  'Technology & AI Timelines',
  'Education Career Roadmaps',
  'Health Facts Posters',
  'Science Visuals',
  'Global Events Summaries',
  'Sports Statistics Posters',
];

function downloadPosterPng(spec: InfographicSpec) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`DAILY LIFE HELPER · ${spec.category.toUpperCase()}`, 60, 82);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px serif';
  ctx.fillText(spec.title.slice(0, 56), 60, 140);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '20px sans-serif';
  ctx.fillText(spec.subtitle.slice(0, 82), 60, 180);

  const maxVal = Math.max(...spec.bars.map((b) => Math.abs(b.value)), 1);
  spec.bars.slice(0, 6).forEach((bar, idx) => {
    const y = 235 + idx * 66;
    ctx.fillStyle = '#e4e4e7';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(bar.label.slice(0, 26), 60, y + 22);

    const trackX = 380;
    const trackW = 540;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(trackX, y, trackW, 28);

    const fillW = Math.max(12, Math.round((Math.abs(bar.value) / maxVal) * trackW));
    ctx.fillStyle = idx === 0 ? '#34d399' : '#10b981';
    ctx.fillRect(trackX, y, fillW, 28);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(bar.display, 945, y + 22);
  });

  ctx.fillStyle = '#71717a';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Verified Source: ${spec.source} · Updated: ${spec.updatedAt}`, 60, 660);

  const link = document.createElement('a');
  link.download = `${spec.id}-infographic.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function InfographicsPage() {
  const { selectedCity } = useCity();
  const { isBookmarked, toggleBookmark, recordView } = usePersonalStore();
  const [selectedCat, setSelectedCat] = useState('All');
  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [fxRates, setFxRates] = useState<Record<string, number>>({});
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    recordView({ title: 'Daily Infographic Center', path: '/infographics', category: 'Visual Data' });
    Promise.all([
      fetch('/api/markets').then((r) => r.json()),
      fetch(`/api/weather?city=${encodeURIComponent(selectedCity.name)}&lat=${selectedCity.lat}&lon=${selectedCity.lon}`).then((r) => r.json()),
      fetch('/api/currency?base=USD').then((r) => r.json()),
    ])
      .then(([m, w, fx]) => {
        setMarkets(m);
        setWeather(w);
        setFxRates(fx?.rates || {});
      })
      .catch(() => {});
  }, [recordView, selectedCity.name, selectedCity.lat, selectedCity.lon]);

  const specs = useMemo<InfographicSpec[]>(() => {
    const nowLabel = formatTimestamp(markets?.lastUpdated || new Date().toISOString());
    const qMap = new Map((markets?.quotes ?? []).map((q) => [q.symbol, q]));
    const gold = qMap.get('GC=F')?.price ?? 0;
    const silver = qMap.get('SI=F')?.price ?? 0;
    const brent = qMap.get('BZ=F')?.price ?? 0;
    const wti = qMap.get('CL=F')?.price ?? 0;
    const ng = qMap.get('NG=F')?.price ?? 0;
    const btc = qMap.get('BTC-USD')?.price ?? 0;
    const eth = qMap.get('ETH-USD')?.price ?? 0;

    const bullion = markets?.pakistanBullion;
    const fuels = markets?.fuelPakistan ?? [];
    const vegs = markets?.produceSnapshot?.vegetables ?? [];
    const bonds = markets?.bondsSummary?.usTreasuryCurve ?? [];

    const list: InfographicSpec[] = [
      {
        id: 'info-gold-pk',
        category: 'Gold & Commodity Charts',
        title: 'Pakistan Bullion Purity Breakdown (Spot Derived)',
        subtitle: `Based on XAU $${formatNumber(gold, 2)}/oz & USD/PKR ${bullion?.usdToPkrUsed ?? '--'}`,
        bars: bullion
          ? [
              { label: '24K Gold / Tola', value: bullion.perTola24k, display: `PKR ${formatInteger(bullion.perTola24k)}` },
              { label: '22K Gold / Tola', value: bullion.perTola22k, display: `PKR ${formatInteger(bullion.perTola22k)}` },
              { label: '21K Gold / Tola', value: bullion.perTola21k, display: `PKR ${formatInteger(bullion.perTola21k)}` },
              { label: '18K Gold / Tola', value: bullion.perTola18k, display: `PKR ${formatInteger(bullion.perTola18k)}` },
              { label: 'Silver / Kg Est.', value: bullion.silverPerKgPkr, display: `PKR ${formatInteger(bullion.silverPerKgPkr)}` },
            ]
          : [
              { label: 'Gold Futures (XAU)', value: gold, display: `$${formatNumber(gold, 2)}/oz` },
              { label: 'Silver Futures (XAG)', value: silver, display: `$${formatNumber(silver, 2)}/oz` },
            ],
        source: 'COMEX Spot + ExchangeRate-API',
        updatedAt: nowLabel,
      },
      {
        id: 'info-energy-fuel',
        category: 'Energy & Fuel Charts',
        title: 'Pakistan Pump Prices vs Global Energy',
        subtitle: 'PSO regulated fuel benchmarks alongside ICE Brent & NYMEX WTI crude',
        bars: [
          ...fuels.slice(0, 3).map((f) => ({
            label: f.name.replace(' (Euro 5)', ''),
            value: f.price ?? 0,
            display: f.price ? `PKR ${f.price}` : 'N/A',
          })),
          { label: 'Brent Crude ($/bbl)', value: brent, display: `$${formatNumber(brent, 2)}` },
          { label: 'WTI Crude ($/bbl)', value: wti, display: `$${formatNumber(wti, 2)}` },
          { label: 'Natural Gas ($/MMBtu)', value: ng * 10, display: `$${formatNumber(ng, 2)}` },
        ],
        source: 'Pakistan State Oil + ICE / NYMEX',
        updatedAt: nowLabel,
      },
      {
        id: 'info-stocks',
        category: 'Stock Market Comparisons',
        title: 'Global Equity Benchmarks Snapshot',
        subtitle: 'Latest available index points & daily percentage moves',
        bars: ['^GSPC', '^IXIC', '^DJI', '^FTSE', '^GDAXI', 'KSE100.KA']
          .map((sym) => qMap.get(sym))
          .filter((q): q is NonNullable<typeof q> => Boolean(q && q.price !== null))
          .map((q) => ({
            label: q.name,
            value: q.price ?? 0,
            display: `${formatInteger(q.price ?? 0)} (${(q.changePercent ?? 0) >= 0 ? '+' : ''}${(q.changePercent ?? 0).toFixed(2)}%)`,
          })),
        source: 'Yahoo Finance Exchange Feeds',
        updatedAt: nowLabel,
      },
      {
        id: 'info-fx',
        category: 'Currency Exchange Comparisons',
        title: '1 USD Purchasing Equivalence Across Currencies',
        subtitle: 'Live mid-market interbank FX comparison',
        bars: ['PKR', 'INR', 'SAR', 'AED', 'EUR', 'GBP']
          .filter((code) => typeof fxRates[code] === 'number')
          .map((code) => ({
            label: `USD / ${code}`,
            value: fxRates[code],
            display: `${formatNumber(fxRates[code], code === 'PKR' ? 2 : 3)} ${code}`,
          })),
        source: 'Open ExchangeRate-API',
        updatedAt: nowLabel,
      },
      {
        id: 'info-crypto',
        category: 'Financial Infographics',
        title: 'Major Digital Assets & US Treasury Yields',
        subtitle: 'Live crypto spot alongside US Department of the Treasury curve',
        bars: [
          ...(btc ? [{ label: 'Bitcoin (USD)', value: btc, display: `$${formatInteger(btc)}` }] : []),
          ...(eth ? [{ label: 'Ethereum (USD)', value: eth * 10, display: `$${formatInteger(eth)}` }] : []),
          ...bonds.slice(0, 4).map((b) => ({
            label: `US ${b.maturity} Yield`,
            value: b.yieldPct * 1000,
            display: `${b.yieldPct.toFixed(2)}%`,
          })),
        ],
        source: 'Yahoo Finance + US Treasury Fiscal Data',
        updatedAt: nowLabel,
      },
      {
        id: 'info-weather',
        category: 'Weather Infographics',
        title: `7-Day Temperature Curve · ${selectedCity.name}`,
        subtitle: `${selectedCity.country} daily high temperatures (°C)`,
        bars: (weather?.daily ?? []).slice(0, 6).map((d) => ({
          label: `${d.date} (${d.condition})`,
          value: d.tempMax,
          display: `${Math.round(d.tempMax)}° / ${Math.round(d.tempMin)}°C`,
        })),
        source: weather?.sourceName || 'Open-Meteo Forecast',
        updatedAt: formatTimestamp(weather?.lastUpdated),
      },
      {
        id: 'info-agri',
        category: 'Agriculture Infographics',
        title: 'Punjab AMIS Wholesale Mandi Snapshot (Lahore)',
        subtitle: 'Verified fair average wholesale rates per kg estimate',
        bars: vegs.slice(0, 6).map((v) => ({
          label: v.name,
          value: v.perKgEstimate ?? 0,
          display: v.perKgEstimate ? `PKR ${formatNumber(v.perKgEstimate, 1)}/kg` : 'Unavailable',
        })),
        source: 'AMIS Punjab Govt Wholesale Portal',
        updatedAt: nowLabel,
      },
      {
        id: 'info-economy',
        category: 'Economy Explainers',
        title: 'Inflation Drivers & Household Cost Buckets (Framework)',
        subtitle: 'Reference structure explaining how energy, FX, food, and rates transmit to CPI',
        bars: [
          { label: 'Energy & Transport Pass-Through', value: 85, display: 'High Weight' },
          { label: 'Food & Wholesale Produce', value: 78, display: 'Core Basket' },
          { label: 'FX / Imported Goods Cost', value: 70, display: 'FX Sensitive' },
          { label: 'Housing & Utilities', value: 64, display: 'Fixed + Tariff' },
          { label: 'Central Bank Policy Rate Impact', value: 55, display: 'Credit Cost' },
        ],
        source: 'Macroeconomic Primer (Educational Reference)',
        updatedAt: 'Conceptual Framework',
      },
      {
        id: 'info-country-comp',
        category: 'Country Comparison Posters',
        title: 'Major Corridor Currency & Energy Reference',
        subtitle: 'Live FX rates across key South Asia, Gulf & Western corridors',
        bars: ['PKR', 'INR', 'AED', 'SAR', 'CAD', 'AUD']
          .filter((c) => fxRates[c])
          .map((c) => ({ label: `1 USD in ${c}`, value: fxRates[c], display: `${formatNumber(fxRates[c], 2)} ${c}` })),
        source: 'Open ExchangeRate-API',
        updatedAt: nowLabel,
      },
      {
        id: 'info-tech-ai',
        category: 'Technology & AI Timelines',
        title: 'AI Computing Milestones (1950–2026 Verified Timeline)',
        subtitle: 'Historical progression of foundational breakthroughs',
        bars: [
          { label: 'Turing Test Paper (1950)', value: 20, display: '1950' },
          { label: 'Backpropagation Popularized (1986)', value: 40, display: '1986' },
          { label: 'ImageNet CNN Breakthrough (2012)', value: 65, display: '2012' },
          { label: 'Transformer Self-Attention (2017)', value: 82, display: '2017' },
          { label: 'Multimodal Grounded LLMs (2024–26)', value: 100, display: '2026' },
        ],
        source: 'Published CS Research Milestones',
        updatedAt: 'Verified Timeline',
      },
      {
        id: 'info-edu-career',
        category: 'Education Career Roadmaps',
        title: 'Verified Global Scholarship Pathways Timeline',
        subtitle: 'Standard annual application months for major international programs',
        bars: [
          { label: 'Chevening (UK) Open Window', value: 90, display: 'Aug – Nov' },
          { label: 'Fulbright (USA / USEFP)', value: 80, display: 'Feb – May' },
          { label: 'DAAD (Germany) Deadlines', value: 75, display: 'Aug – Oct' },
          { label: 'Erasmus Mundus (EU)', value: 85, display: 'Oct – Jan' },
          { label: 'Pakistan HEC Indigenous / Overseas', value: 70, display: 'Rolling / Sem.' },
        ],
        source: 'Official Scholarship Portals',
        updatedAt: 'Annual Cycle Reference',
      },
      {
        id: 'info-health',
        category: 'Health Facts Posters',
        title: 'WHO Adult Physical Health Baseline Benchmarks',
        subtitle: 'Standard evidence-based clinical reference thresholds',
        bars: [
          { label: 'WHO Healthy BMI Lower Bound', value: 18.5, display: '18.5 kg/m²' },
          { label: 'WHO Healthy BMI Upper Bound', value: 24.9, display: '24.9 kg/m²' },
          { label: 'Recommended Moderate Activity/Wk', value: 150, display: '150 min/wk' },
          { label: 'Recommended Adult Sleep', value: 8, display: '7–9 hrs/night' },
        ],
        source: 'World Health Organization Guidelines',
        updatedAt: 'Reference Standard',
      },
      {
        id: 'info-science',
        category: 'Science Visuals',
        title: 'Planetary & Physical Constants Comparison',
        subtitle: 'Light travel minutes from the Sun across inner & outer worlds',
        bars: [
          { label: 'Mercury (Light Travel)', value: 3.2, display: '3.2 min' },
          { label: 'Earth (1 AU)', value: 8.3, display: '8.3 min' },
          { label: 'Mars', value: 12.7, display: '12.7 min' },
          { label: 'Jupiter', value: 43.3, display: '43.3 min' },
        ],
        source: 'NASA Solar System Reference',
        updatedAt: 'Astronomical Constant',
      },
      {
        id: 'info-events',
        category: 'Global Events Summaries',
        title: '2026 Major UN & Global Observance Calendar',
        subtitle: 'Key recurring international milestone dates',
        bars: [
          { label: 'International Mother Earth Day', value: 422, display: 'Apr 22' },
          { label: 'World Environment Day', value: 605, display: 'Jun 05' },
          { label: 'Pakistan Independence Day', value: 814, display: 'Aug 14' },
          { label: 'Human Rights Day', value: 1210, display: 'Dec 10' },
        ],
        source: 'UN Observances & Cabinet Division PK',
        updatedAt: '2026 Calendar',
      },
      {
        id: 'info-sports',
        category: 'Sports Statistics Posters',
        title: 'Cricket Match Format Over & Law Structure',
        subtitle: 'Official ICC standard match overs per innings by format',
        bars: [
          { label: 'T20 International (Overs)', value: 20, display: '20 Overs' },
          { label: 'One Day International (ODI)', value: 50, display: '50 Overs' },
          { label: 'Test Cricket (Overs/Day Target)', value: 90, display: '90 Overs/Day' },
        ],
        source: 'ICC Playing Conditions',
        updatedAt: 'Official Format Rules',
      },
    ];

    return list;
  }, [markets, weather, fxRates, selectedCity.name, selectedCity.country]);

  const visible = useMemo(
    () => (selectedCat === 'All' ? specs : specs.filter((s) => s.category === selectedCat)),
    [specs, selectedCat],
  );

  const handleShare = async (spec: InfographicSpec) => {
    const shareUrl = `${window.location.origin}/infographics#${spec.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: spec.title, text: spec.subtitle, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${spec.title} — ${shareUrl}`);
        setShareNote(`Copied share link for "${spec.title}"`);
        setTimeout(() => setShareNote(null), 2500);
      }
    } catch {
      // User canceled share
    }
  };

  return (
    <>
      <SeoHead
        title="Daily Infographic Center – Downloadable Visual Posters & Charts | Daily Life Helper"
        description="Explore 15 visual infographic categories built strictly from live market, weather, agriculture, FX, and verified educational datasets with instant PNG export."
        path="/infographics"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
            Daily Infographic Center · 15 Visual Categories
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <PieChart className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Verified Data Posters &amp; Visual Explainers</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5">
            Generated cleanly from live platform metrics and verified references—download any poster as a high-res PNG or save to your dashboard.
          </p>
          {shareNote && <p className="text-xs text-emerald-500 mt-1.5">{shareNote}</p>}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {INFOGRAPHIC_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCat === cat
                  ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                  : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visible.map((spec) => {
            const maxVal = Math.max(...spec.bars.map((b) => Math.abs(b.value)), 1);
            const saved = isBookmarked(spec.id);
            return (
              <article
                key={spec.id}
                id={spec.id}
                className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{spec.category}</div>
                      <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-0.5">{spec.title}</h2>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{spec.subtitle}</p>
                    </div>
                  </div>

                  {/* SVG Data Chart Poster */}
                  <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-4 space-y-3">
                    {spec.bars.map((bar, i) => {
                      const pct = Math.max(6, Math.round((Math.abs(bar.value) / maxVal) * 100));
                      return (
                        <div key={`${spec.id}-${bar.label}`} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="text-slate-700 dark:text-zinc-200 font-medium truncate">{bar.label}</span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                              {bar.display}
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                            <div
                              className={`h-full rounded ${i === 0 ? 'bg-emerald-400' : 'bg-emerald-500/80'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500 dark:text-zinc-500 tabular-nums">
                    Source: {spec.source} · {spec.updatedAt}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          id: spec.id,
                          type: 'infographic',
                          title: spec.title,
                          subtitle: spec.category,
                          url: `/infographics#${spec.id}`,
                          isExternal: false,
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                        saved
                          ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                          : 'border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-emerald-500'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare(spec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-emerald-500"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPosterPng(spec)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300 font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
