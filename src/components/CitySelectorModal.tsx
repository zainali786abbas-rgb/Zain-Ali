import { useEffect, useState } from 'react';
import { Globe, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useCity } from '../context/CityContext';
import { SUPPORTED_COUNTRIES } from '../data/cities';

interface CitySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GeoResult {
  name: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
}

export function CitySelectorModal({ isOpen, onClose }: CitySelectorModalProps) {
  const { selectedCity, setCity, presetCities, detectLocation, detectingLocation, locationError } = useCity();
  const [query, setQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [remoteResults, setRemoteResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemoteResults([]);
      return;
    }

    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/weather/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as { results?: GeoResult[] };
          setRemoteResults(data.results ?? []);
        }
      } catch {
        setRemoteResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(handle);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const filteredPresets = presetCities.filter((c) => {
    const matchesCountry = countryFilter === 'All' || c.country === countryFilter;
    const matchesQuery =
      !query.trim() ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.country.toLowerCase().includes(query.toLowerCase());
    return matchesCountry && matchesQuery;
  });

  const chooseCity = (city: GeoResult) => {
    setCity({ ...city, isAutoDetected: false });
    onClose();
  };

  const quickSelectCountry = (countryName: string, defaultCityId: string) => {
    setCountryFilter(countryName);
    const match = presetCities.find((c) => c.id === defaultCityId) ?? presetCities.find((c) => c.country === countryName);
    if (match) {
      setCity({
        name: match.name,
        country: match.country,
        lat: match.lat,
        lon: match.lon,
        timezone: match.timezone,
        isAutoDetected: false,
      });
    }
  };

  const handleAutoDetect = async () => {
    const res = await detectLocation();
    if (res.ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
          <div>
            <h2 id="city-modal-title" className="text-lg font-semibold text-white">
              Select Your Country &amp; City
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Personalize weather, intelligence feed, local news, currency, fuel, and global events.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city selector"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 mb-2">
              <Globe className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Quick Country Selector (Active: {selectedCity.country})</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCountryFilter('All')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  countryFilter === 'All'
                    ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-emerald-500'
                }`}
              >
                All Countries
              </button>
              {SUPPORTED_COUNTRIES.map((country) => {
                const active = selectedCity.country === country.name;
                return (
                  <button
                    key={country.cca2}
                    type="button"
                    onClick={() => quickSelectCountry(country.name, country.defaultCityId)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold'
                        : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-emerald-500'
                    }`}
                  >
                    {country.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any city worldwide (e.g., Faisalabad, Dubai, London, Berlin)..."
                className="w-full pl-10 pr-10 py-2.5 text-sm text-white bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear city search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleAutoDetect}
              disabled={detectingLocation}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LocateFixed className={`w-4 h-4 ${detectingLocation ? 'animate-spin' : ''}`} />
              <span>{detectingLocation ? 'Detecting...' : 'Detect My Location'}</span>
            </button>
          </div>

          {locationError && (
            <div className="rounded-lg bg-zinc-950 border border-amber-500/40 px-4 py-2.5 text-xs text-amber-200">
              {locationError}
            </div>
          )}

          {query.trim().length >= 2 && (
            <div>
              <h3 className="text-xs font-semibold text-zinc-400 mb-2">
                {searching ? 'Searching global cities...' : 'Global Search Matches'}
              </h3>
              {remoteResults.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {remoteResults.map((r, i) => (
                    <button
                      key={`${r.name}-${r.lat}-${i}`}
                      type="button"
                      onClick={() => chooseCity(r)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-800 bg-zinc-950 hover:border-emerald-500 hover:bg-zinc-800 text-left transition-colors"
                    >
                      <span className="text-sm font-medium text-white truncate">{r.name}</span>
                      <span className="text-xs text-zinc-400 shrink-0 ml-2">{r.country}</span>
                    </button>
                  ))}
                </div>
              ) : (
                !searching && (
                  <p className="text-xs text-zinc-400">No global geocoding matches found for &ldquo;{query}&rdquo;.</p>
                )
              )}
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold text-zinc-400 mb-2.5">
              Pakistan &amp; International Featured Cities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredPresets.map((city) => {
                const isActive =
                  selectedCity.name.toLowerCase() === city.name.toLowerCase() &&
                  Math.abs(selectedCity.lat - city.lat) < 0.2;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() =>
                      chooseCity({
                        name: city.name,
                        country: city.country,
                        lat: city.lat,
                        lon: city.lon,
                        timezone: city.timezone,
                      })
                    }
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left transition-colors ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                        : 'border-zinc-800 bg-zinc-950 hover:border-emerald-500/70 hover:bg-zinc-800 text-white'
                    }`}
                  >
                    <MapPin className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-zinc-950' : 'text-emerald-400'}`} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{city.name}</div>
                      <div className={`text-[11px] truncate ${isActive ? 'text-zinc-900 font-medium' : 'text-zinc-400'}`}>
                        {city.country}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
