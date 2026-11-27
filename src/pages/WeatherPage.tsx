import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Eye,
  LocateFixed,
  MapPin,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { CitySelectorModal } from '../components/CitySelectorModal';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { FEATURED_CITIES } from '../data/cities';
import type { WeatherResponse } from '../types';
import { formatDataModeLabel, formatTimestamp, formatWindDirection } from '../utils/formatters';

export function WeatherPage() {
  const { selectedCity, setCity, detectLocation, detectingLocation, locationError } = useCity();
  const [searchParams] = useSearchParams();
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [geoBannerDismissed, setGeoBannerDismissed] = useState(false);

  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (cityParam) {
      const match = FEATURED_CITIES.find((c) => c.name.toLowerCase() === cityParam.toLowerCase());
      if (match && match.name !== selectedCity.name) {
        setCity({
          name: match.name,
          country: match.country,
          lat: match.lat,
          lon: match.lon,
          timezone: match.timezone,
          isAutoDetected: false,
        });
      }
    }
  }, [searchParams, selectedCity.name, setCity]);

  const loadWeather = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        city: selectedCity.name,
        country: selectedCity.country,
        lat: String(selectedCity.lat),
        lon: String(selectedCity.lon),
        timezone: selectedCity.timezone,
      });
      const res = await fetch(`/api/weather?${params.toString()}`);
      const json = (await res.json()) as WeatherResponse;
      setWeather(json);
    } catch {
      setWeather({
        city: { ...selectedCity },
        current: null,
        hourly: [],
        daily: [],
        sunrise: null,
        sunset: null,
        alerts: [],
        sourceName: 'Open-Meteo Weather Service',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: 'Unable to fetch weather forecast.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
  }, [selectedCity.name, selectedCity.lat, selectedCity.lon]);

  const countries = ['All', ...Array.from(new Set(FEATURED_CITIES.map((c) => c.country)))];
  const visibleCities =
    countryFilter === 'All'
      ? FEATURED_CITIES
      : FEATURED_CITIES.filter((c) => c.country === countryFilter);

  const formatTimeOnly = (iso?: string | null) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(11, 16) || iso;
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const handlePermissionDetect = async () => {
    const res = await detectLocation();
    if (!res.ok) {
      setCityModalOpen(true);
    }
  };

  return (
    <>
      <SeoHead
        title={`Weather in ${selectedCity.name}, ${selectedCity.country} – Daily Life Helper`}
        description={`Live weather conditions, automatic city detection, hourly outlook, rain probability, UV index, wind speed and direction, sunrise, sunset, and 7-day forecast for ${selectedCity.name}.`}
        path="/weather"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-400 mb-1">
              Global &amp; Local Weather Dashboard
              {selectedCity.isAutoDetected ? ' · Auto-Detected Locality' : ''}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              {selectedCity.name}, {selectedCity.country}
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5 tabular-nums">
              Source: {weather?.sourceName ?? 'Open-Meteo Weather Service'} ·{' '}
              {weather ? formatDataModeLabel(weather.dataMode) : 'Loading'} · Updated:{' '}
              {formatTimestamp(weather?.lastUpdated)}
            </p>
            {weather?.stationNote && (
              <p className="text-xs text-zinc-500 mt-1">{weather.stationNote}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePermissionDetect}
              disabled={detectingLocation}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
            >
              <LocateFixed className={`w-4 h-4 ${detectingLocation ? 'animate-spin' : ''}`} />
              <span>{detectingLocation ? 'Detecting Location...' : 'Detect My Location'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-zinc-900 border border-zinc-700 hover:border-emerald-500 rounded-lg transition-colors"
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Search City</span>
            </button>
            <button
              type="button"
              onClick={loadWeather}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-white bg-zinc-900 border border-zinc-700 hover:border-emerald-500 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {!selectedCity.isAutoDetected && !geoBannerDismissed && (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-zinc-300">
              <strong className="text-white">Automatic Location Weather:</strong> Allow browser location permission to load weather for your nearest supported locality, or search any city worldwide manually.
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePermissionDetect}
                className="px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-md"
              >
                Allow &amp; Detect
              </button>
              <button
                type="button"
                onClick={() => setGeoBannerDismissed(true)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white"
              >
                Use Manual Selection
              </button>
            </div>
          </div>
        )}

        {locationError && (
          <div className="rounded-xl border border-amber-500/40 bg-zinc-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-amber-200">
            <span>{locationError}</span>
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md shrink-0"
            >
              Open Manual City Search
            </button>
          </div>
        )}

        {weather?.alerts && weather.alerts.length > 0 && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm text-amber-200">
              <div className="font-semibold text-amber-300">Weather Advisory</div>
              {weather.alerts.map((alert, i) => (
                <p key={i}>{alert}</p>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : weather?.dataMode === 'unavailable' || !weather?.current ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
            <p className="text-base font-semibold text-white">Weather Data Currently Unavailable</p>
            <p className="text-sm text-zinc-400">{weather?.error || 'Could not reach Open-Meteo API.'}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 text-white p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-emerald-400 font-semibold">Current Conditions</div>
                    <div className="text-5xl font-bold font-mono tabular-nums mt-2 text-white">
                      {Math.round(weather.current.temperature)}°C
                    </div>
                    <div className="text-base text-zinc-200 mt-1">{weather.current.condition}</div>
                  </div>
                  <CloudSun className="w-12 h-12 text-emerald-400" aria-hidden="true" />
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800 grid grid-cols-2 gap-4 text-sm text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-emerald-400" />
                    <span className="tabular-nums">
                      Feels like {Math.round(weather.current.apparentTemperature)}°C
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-emerald-400" />
                    <span className="tabular-nums">{formatWindDirection(weather.current.windDirection)}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Droplets className="w-4 h-4 text-emerald-400" />
                    <span>Humidity</span>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-2">
                    {weather.current.humidity}%
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Wind className="w-4 h-4 text-emerald-400" />
                    <span>Wind Speed</span>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-2">
                    {weather.current.windSpeed} km/h
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <CloudRain className="w-4 h-4 text-emerald-400" />
                    <span>Rain Prob.</span>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-2">
                    {weather.current.precipitationProb !== null && weather.current.precipitationProb !== undefined
                      ? `${weather.current.precipitationProb}%`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Eye className="w-4 h-4 text-emerald-400" />
                    <span>Visibility</span>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-2">
                    {weather.current.visibilityKm !== null ? `${weather.current.visibilityKm} km` : '—'}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Sun className="w-4 h-4 text-emerald-400" />
                    <span>UV Index</span>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-white mt-2">
                    {weather.current.uvIndex !== null ? weather.current.uvIndex.toFixed(1) : '—'}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Sunrise className="w-4 h-4 text-emerald-400" />
                    <span>Sunrise</span>
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-white mt-2">
                    {formatTimeOnly(weather.sunrise)}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 col-span-2 sm:col-span-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Sunset className="w-4 h-4 text-emerald-400" />
                    <span>Sunset</span>
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-white mt-2">
                    {formatTimeOnly(weather.sunset)}
                  </div>
                </div>
              </div>
            </div>

            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Next 24 Hours Forecast</h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {weather.hourly.slice(0, 16).map((hr) => (
                  <div
                    key={hr.time}
                    className="min-w-[96px] rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-center shrink-0"
                  >
                    <div className="text-xs text-zinc-400 tabular-nums">{hr.time.slice(11, 16)}</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-white my-1">
                      {Math.round(hr.temperature)}°C
                    </div>
                    <div className="text-[11px] text-zinc-300 line-clamp-1">{hr.condition}</div>
                    {hr.precipitationProb !== null && (
                      <div className="text-[11px] text-emerald-400 mt-1 tabular-nums">
                        Rain {hr.precipitationProb}%
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">7-Day Forecast</h2>
              <div className="divide-y divide-zinc-800">
                {weather.daily.map((day) => {
                  const label = new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  });
                  return (
                    <div
                      key={day.date}
                      className="py-3 grid grid-cols-2 sm:grid-cols-5 gap-3 items-center text-sm"
                    >
                      <div className="font-medium text-white">{label}</div>
                      <div className="text-zinc-300">{day.condition}</div>
                      <div className="text-xs text-zinc-400 tabular-nums hidden sm:block">
                        UV Max: {day.uvIndexMax !== null ? day.uvIndexMax.toFixed(1) : '—'}
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums hidden sm:block">
                        Precip: {day.precipitationSum !== null ? `${day.precipitationSum} mm` : '—'}
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <span className="font-semibold text-emerald-400">{Math.round(day.tempMax)}°</span>
                        <span className="text-zinc-500 mx-1">/</span>
                        <span className="text-zinc-400">{Math.round(day.tempMin)}°C</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">Quick City &amp; Country Directory</h2>
            <div className="flex items-center gap-2">
              <label htmlFor="weather-country" className="text-xs font-medium text-zinc-400">
                Country:
              </label>
              <select
                id="weather-country"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="px-3 py-1.5 text-xs text-white rounded-lg border border-zinc-700 bg-zinc-950"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
            {visibleCities.map((city) => {
              const active = city.name === selectedCity.name;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() =>
                    setCity({
                      name: city.name,
                      country: city.country,
                      lat: city.lat,
                      lon: city.lon,
                      timezone: city.timezone,
                      isAutoDetected: false,
                    })
                  }
                  className={`px-3 py-2.5 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-emerald-400 text-zinc-950 border-emerald-400'
                      : 'bg-zinc-950 text-white border-zinc-800 hover:border-emerald-500'
                  }`}
                >
                  <div className="text-sm font-medium truncate">{city.name}</div>
                  <div className={`text-[11px] truncate ${active ? 'text-zinc-900 font-medium' : 'text-zinc-400'}`}>
                    {city.country}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <CitySelectorModal isOpen={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </>
  );
}
