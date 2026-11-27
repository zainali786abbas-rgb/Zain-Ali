import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CloudSun,
  ExternalLink,
  Globe,
  Newspaper,
  Search,
  Star,
  X,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { GlobalEventItem, NewsItem, WeatherResponse, WorldCountryItem } from '../types';
import { formatInteger, formatNumber } from '../utils/formatters';

const WORLD_REGIONS = ['All', 'Asia', 'Europe', 'Americas', 'Africa', 'Oceania'];

const REGION_MAP_BLOBS = [
  { id: 'Americas', label: 'Americas', d: 'M65,45 L145,45 L175,115 L155,210 L110,235 L85,165 L50,105 Z', cx: 112, cy: 120 },
  { id: 'Europe', label: 'Europe', d: 'M245,35 L335,30 L345,88 L250,95 L235,68 Z', cx: 290, cy: 62 },
  { id: 'Africa', label: 'Africa', d: 'M245,102 L340,100 L370,155 L325,225 L270,220 L240,150 Z', cx: 300, cy: 162 },
  { id: 'Asia', label: 'Asia', d: 'M345,30 L515,38 L535,125 L445,165 L350,120 Z', cx: 438, cy: 92 },
  { id: 'Oceania', label: 'Oceania', d: 'M460,175 L545,175 L555,230 L470,235 Z', cx: 506, cy: 205 },
];

export function WorldExplorerPage() {
  const { setCity } = useCity();
  const { favouriteCountries, toggleFavouriteCountry, recordView } = usePersonalStore();

  const [countries, setCountries] = useState<WorldCountryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [selectedCode, setSelectedCode] = useState('PK');
  const [compareCodes, setCompareCodes] = useState<string[]>(['PK', 'AE']);
  const [compareMode, setCompareMode] = useState(false);

  const [wikiSummary, setWikiSummary] = useState<string | null>(null);
  const [capitalWeather, setCapitalWeather] = useState<WeatherResponse | null>(null);
  const [countryNews, setCountryNews] = useState<NewsItem[]>([]);
  const [countryEvents, setCountryEvents] = useState<GlobalEventItem[]>([]);
  const [usdRates, setUsdRates] = useState<Record<string, number>>({});

  useEffect(() => {
    recordView({ title: 'Interactive World Explorer', path: '/world-explorer', category: 'World' });
    Promise.all([
      fetch('/api/world/countries').then((r) => r.json()),
      fetch('/api/currency?base=USD').then((r) => r.json()),
    ])
      .then(([wJson, cJson]) => {
        if (Array.isArray(wJson.countries)) {
          setCountries(wJson.countries);
        }
        if (cJson?.rates) {
          setUsdRates(cJson.rates);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [recordView]);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.cca2 === selectedCode) ?? countries[0] ?? null,
    [countries, selectedCode],
  );

  useEffect(() => {
    if (!selectedCountry) return;
    let active = true;
    setWikiSummary(null);
    setCapitalWeather(null);

    fetch(`/api/world/summary?country=${encodeURIComponent(selectedCountry.name)}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setWikiSummary(d.extract || null);
      })
      .catch(() => {});

    fetch(
      `/api/weather?city=${encodeURIComponent(selectedCountry.capital !== 'N/A' ? selectedCountry.capital : selectedCountry.name)}&country=${encodeURIComponent(selectedCountry.name)}&lat=${selectedCountry.latlng[0]}&lon=${selectedCountry.latlng[1]}`,
    )
      .then((r) => r.json())
      .then((d) => {
        if (active) setCapitalWeather(d);
      })
      .catch(() => {});

    fetch(`/api/news?q=${encodeURIComponent(selectedCountry.name)}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d.items)) setCountryNews(d.items.slice(0, 4));
      })
      .catch(() => {});

    fetch(`/api/events?country=${encodeURIComponent(selectedCountry.cca2)}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d.events)) setCountryEvents(d.events.slice(0, 5));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [selectedCountry]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      const regOk = regionFilter === 'All' || c.region === regionFilter;
      if (!regOk) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.cca2.toLowerCase() === q ||
        c.currencies.some((cur) => cur.code.toLowerCase().includes(q))
      );
    });
  }, [countries, query, regionFilter]);

  const toggleCompareCode = (code: string) => {
    setCompareCodes((prev) => {
      if (prev.includes(code)) return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      if (prev.length >= 3) return [prev[1], prev[2], code];
      return [...prev, code];
    });
  };

  const comparedCountries = useMemo(
    () => compareCodes.map((cd) => countries.find((c) => c.cca2 === cd)).filter((x): x is WorldCountryItem => Boolean(x)),
    [compareCodes, countries],
  );

  return (
    <>
      <SeoHead
        title="Interactive World Explorer & Country Comparison – Daily Life Helper"
        description="Explore 200+ countries interactively: flags, capitals, population, languages, live FX rates, capital weather, filtered news, holidays, and side-by-side country comparisons."
        path="/world-explorer"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Interactive World Explorer
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Globe className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Global Country Profiles &amp; Comparison Directory</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5">
              ISO-3166 registry with live exchange rates, Open-Meteo capital forecasts, Wikipedia facts, holidays, and filtered news.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              compareMode
                ? 'bg-emerald-400 text-zinc-950 border-emerald-400'
                : 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white border-slate-300 dark:border-zinc-700 hover:border-emerald-500'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{compareMode ? 'Exit Compare View' : `Compare Countries (${compareCodes.length}/3)`}</span>
          </button>
        </div>

        {/* Interactive Regional World Map + Quick Region Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Select a World Region or Search Countries
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {WORLD_REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    regionFilter === r
                      ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                      : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-500'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country, capital, currency (e.g. Pakistan, PKR, Tokyo)..."
                className="w-full pl-9 pr-8 py-2.5 text-sm text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear country search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
              Showing {filteredCountries.length} sovereign countries &amp; territories
            </div>
          </div>

          <div className="lg:col-span-7">
            <svg viewBox="0 0 600 260" className="w-full h-auto rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-2">
              {REGION_MAP_BLOBS.map((reg) => {
                const active = regionFilter === reg.id;
                return (
                  <g
                    key={reg.id}
                    onClick={() => setRegionFilter(active ? 'All' : reg.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={reg.d}
                      className={
                        active
                          ? 'fill-emerald-400/35 stroke-emerald-400'
                          : 'fill-zinc-300/60 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700 hover:fill-emerald-500/20'
                      }
                      strokeWidth="1.5"
                    />
                    <text
                      x={reg.cx}
                      y={reg.cy}
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-white text-[11px] font-semibold pointer-events-none"
                    >
                      {reg.label}
                    </text>
                  </g>
                );
              })}
              {selectedCountry && (
                <circle
                  cx={((selectedCountry.latlng[1] + 180) / 360) * 580 + 10}
                  cy={((90 - selectedCountry.latlng[0]) / 180) * 240 + 10}
                  r="5"
                  className="fill-emerald-400 stroke-black"
                  strokeWidth="1.5"
                />
              )}
            </svg>
          </div>
        </div>

        {/* Comparison Table if Active */}
        {compareMode && comparedCountries.length > 0 && (
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-500/40 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Side-by-Side Country Comparison
              </h2>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                Click &ldquo;Compare&rdquo; on any country card below to swap up to 3 countries
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-zinc-800 text-xs text-slate-500 dark:text-zinc-400">
                    <th className="py-2 pr-4">Metric</th>
                    {comparedCountries.map((c) => (
                      <th key={c.cca2} className="py-2 px-3 text-slate-900 dark:text-white font-semibold">
                        <div className="flex items-center gap-2">
                          <img src={c.flagUrl} alt={`${c.name} flag`} className="w-5 h-3.5 object-cover rounded-xs" referrerPolicy="no-referrer" />
                          <span>{c.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 text-xs">
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Capital</td>
                    {comparedCountries.map((c) => <td key={c.cca2} className="py-2.5 px-3 font-medium">{c.capital}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Region / Subregion</td>
                    {comparedCountries.map((c) => <td key={c.cca2} className="py-2.5 px-3">{c.subregion}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Population</td>
                    {comparedCountries.map((c) => (
                      <td key={c.cca2} className="py-2.5 px-3 font-mono tabular-nums">
                        {c.population ? formatInteger(c.population) : 'Unavailable'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Area (km²)</td>
                    {comparedCountries.map((c) => (
                      <td key={c.cca2} className="py-2.5 px-3 font-mono tabular-nums">
                        {c.areaKm2 > 0 ? formatInteger(c.areaKm2) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Currency &amp; 1 USD Rate</td>
                    {comparedCountries.map((c) => {
                      const cur = c.currencies[0];
                      const rate = cur && usdRates[cur.code] ? `${formatNumber(usdRates[cur.code], 2)} ${cur.code}` : '';
                      return (
                        <td key={c.cca2} className="py-2.5 px-3 font-mono tabular-nums">
                          {cur ? `${cur.code} (${cur.name})${rate ? ` · ${rate}` : ''}` : 'N/A'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-zinc-400">Languages</td>
                    {comparedCountries.map((c) => <td key={c.cca2} className="py-2.5 px-3">{c.languages.join(', ') || 'N/A'}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Main Split: Directory List + Country Detail Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 max-h-[680px] overflow-y-auto divide-y divide-slate-200 dark:divide-zinc-800">
            {loading ? (
              <div className="p-6 text-sm text-slate-500 dark:text-zinc-400">Loading country directory...</div>
            ) : filteredCountries.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 dark:text-zinc-400">No countries match your search filter.</div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = c.cca2 === selectedCountry?.cca2;
                const isFav = favouriteCountries.includes(c.cca2);
                const isComp = compareCodes.includes(c.cca2);
                return (
                  <div
                    key={c.cca2}
                    className={`p-3.5 flex items-center justify-between gap-2 transition-colors ${
                      isSelected ? 'bg-emerald-500/10' : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCode(c.cca2)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1"
                    >
                      <img
                        src={c.flagUrl}
                        alt={`${c.name} flag`}
                        className="w-8 h-5 object-cover rounded border border-slate-300 dark:border-zinc-700 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{c.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {c.capital} · {c.currencies[0]?.code || c.region}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompareCode(c.cca2)}
                        title="Toggle in side-by-side comparison"
                        className={`px-2 py-1 text-[10px] font-semibold rounded border ${
                          isComp
                            ? 'bg-emerald-400 text-zinc-950 border-emerald-400'
                            : 'border-slate-300 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:border-emerald-500'
                        }`}
                      >
                        {isComp ? 'Added' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavouriteCountry(c.cca2)}
                        aria-label={`Favourite ${c.name}`}
                        className={`p-1.5 rounded ${isFav ? 'text-amber-400' : 'text-slate-400 dark:text-zinc-600 hover:text-amber-400'}`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-8 space-y-6">
            {selectedCountry && (
              <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedCountry.flagUrl}
                      alt={`${selectedCountry.name} national flag`}
                      className="w-16 h-11 object-cover rounded-lg border border-slate-300 dark:border-zinc-700"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {selectedCountry.subregion} · {selectedCountry.cca2}/{selectedCountry.cca3}
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                        {selectedCountry.name}
                      </h2>
                      <div className="text-xs text-slate-500 dark:text-zinc-400">{selectedCountry.officialName}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setCity({
                        name: selectedCountry.capital !== 'N/A' ? selectedCountry.capital : selectedCountry.name,
                        country: selectedCountry.name,
                        lat: selectedCountry.latlng[0],
                        lon: selectedCountry.latlng[1],
                        timezone: 'auto',
                      })
                    }
                    className="px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Set Active Platform Location
                  </button>
                </div>

                {/* Fact Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400">Capital City</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{selectedCountry.capital}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400">
                      Population {selectedCountry.populationYear ? `(${selectedCountry.populationYear})` : ''}
                    </div>
                    <div className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {selectedCountry.population ? formatInteger(selectedCountry.population) : 'Unavailable'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400">Currency &amp; Rate</div>
                    <div className="text-sm font-mono font-semibold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                      {selectedCountry.currencies[0]
                        ? `${selectedCountry.currencies[0].code}${
                            usdRates[selectedCountry.currencies[0].code]
                              ? ` · 1 USD = ${formatNumber(usdRates[selectedCountry.currencies[0].code], 2)}`
                              : ''
                          }`
                        : 'N/A'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400">Languages</div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white mt-1 truncate">
                      {selectedCountry.languages.join(', ') || 'N/A'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400">Solar Timezone Est.</div>
                    <div className="text-sm font-mono font-medium text-slate-900 dark:text-white mt-1">
                      {selectedCountry.timezones[0]}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                    <div className="text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                      <CloudSun className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      <span>Capital Weather</span>
                    </div>
                    <div className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {capitalWeather?.current
                        ? `${Math.round(capitalWeather.current.temperature)}°C · ${capitalWeather.current.condition}`
                        : 'Loading...'}
                    </div>
                  </div>
                </div>

                {/* Encyclopedia & Industries */}
                {(selectedCountry.overview || wikiSummary) && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Country Overview</h3>
                    <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {selectedCountry.overview || wikiSummary}
                    </p>
                    {selectedCountry.overview && wikiSummary && (
                      <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{wikiSummary}</p>
                    )}
                  </div>
                )}

                {selectedCountry.industries && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                      <div className="font-semibold text-emerald-600 dark:text-emerald-400">Key Industries</div>
                      <ul className="space-y-1 text-slate-700 dark:text-zinc-300 list-disc list-inside">
                        {selectedCountry.industries.map((ind) => <li key={ind}>{ind}</li>)}
                      </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                      <div className="font-semibold text-emerald-600 dark:text-emerald-400">Tourism &amp; Education</div>
                      <p className="text-slate-700 dark:text-zinc-300">{selectedCountry.educationHighlight}</p>
                      <div className="text-slate-500 dark:text-zinc-400">
                        Highlights: {selectedCountry.tourismHighlights?.join(' · ')}
                      </div>
                    </div>
                  </div>
                )}

                {/* Holidays & Country News */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-zinc-800">
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Newspaper className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                      <span>Related Verified Headlines</span>
                    </h3>
                    {countryNews.length > 0 ? (
                      <ul className="space-y-2 text-xs">
                        {countryNews.map((n) => (
                          <li key={n.id}>
                            <a
                              href={n.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-start justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500 text-slate-800 dark:text-zinc-200"
                            >
                              <span className="line-clamp-2">{n.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        No recent country-specific RSS items matched; browse Global News for full coverage.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Holidays &amp; Global Observances
                    </h3>
                    <ul className="space-y-2 text-xs">
                      {countryEvents.slice(0, 4).map((ev) => (
                        <li
                          key={ev.id}
                          className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-slate-900 dark:text-white truncate">{ev.title}</span>
                          <span className="font-mono text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">{ev.date}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
