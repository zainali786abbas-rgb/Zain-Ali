import { useEffect, useState } from 'react';
import { FEATURED_CITIES } from '../../data/cities';
import { formatNumber } from '../../utils/formatters';

export function TemperatureConverter() {
  const [value, setValue] = useState('25');
  const [unit, setUnit] = useState<'C' | 'F' | 'K'>('C');

  const n = parseFloat(value);
  const valid = Number.isFinite(n);
  const celsius = !valid ? 0 : unit === 'C' ? n : unit === 'F' ? ((n - 32) * 5) / 9 : n - 273.15;
  const fahrenheit = (celsius * 9) / 5 + 32;
  const kelvin = celsius + 273.15;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">Temperature Converter</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="number"
          step="any"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          aria-label="Temperature value"
        />
        <select
          value={unit}
          onChange={(e) => setUnit(e.target.value as 'C' | 'F' | 'K')}
          className="px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
        >
          <option value="C">Celsius (°C)</option>
          <option value="F">Fahrenheit (°F)</option>
          <option value="K">Kelvin (K)</option>
        </select>
      </div>
      <div className="grid grid-cols-3 gap-3 pt-2 text-center">
        <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-xs text-[#FFFFFF]">Celsius</div>
          <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E]">
            {valid ? `${formatNumber(celsius, 2)} °C` : '—'}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-xs text-[#FFFFFF]">Fahrenheit</div>
          <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E]">
            {valid ? `${formatNumber(fahrenheit, 2)} °F` : '—'}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-xs text-[#FFFFFF]">Kelvin</div>
          <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E]">
            {valid ? `${formatNumber(kelvin, 2)} K` : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}

const LENGTH_TO_METERS: Record<string, { label: string; factor: number }> = {
  mm: { label: 'Millimeters (mm)', factor: 0.001 },
  cm: { label: 'Centimeters (cm)', factor: 0.01 },
  m: { label: 'Meters (m)', factor: 1 },
  km: { label: 'Kilometers (km)', factor: 1000 },
  in: { label: 'Inches (in)', factor: 0.0254 },
  ft: { label: 'Feet (ft)', factor: 0.3048 },
  yd: { label: 'Yards (yd)', factor: 0.9144 },
  mi: { label: 'Miles (mi)', factor: 1609.344 },
};

const WEIGHT_TO_GRAMS: Record<string, { label: string; factor: number }> = {
  mg: { label: 'Milligrams (mg)', factor: 0.001 },
  g: { label: 'Grams (g)', factor: 1 },
  kg: { label: 'Kilograms (kg)', factor: 1000 },
  t: { label: 'Metric Tonnes (t)', factor: 1_000_000 },
  oz: { label: 'Ounces (oz)', factor: 28.349523125 },
  toz: { label: 'Troy Ounces (ozt)', factor: 31.1034768 },
  lb: { label: 'Pounds (lb)', factor: 453.59237 },
  tola: { label: 'Tola (11.6638 g)', factor: 11.6638038 },
};

const GENERAL_UNITS: Record<string, Record<string, { label: string; factor: number }>> = {
  Area: {
    sqm: { label: 'Square Meters (m²)', factor: 1 },
    sqft: { label: 'Square Feet (ft²)', factor: 0.09290304 },
    marla: { label: 'Marla (272.25 ft²)', factor: 25.29285264 },
    kanal: { label: 'Kanal (20 Marla)', factor: 505.8570528 },
    acre: { label: 'Acres', factor: 4046.8564224 },
    ha: { label: 'Hectares', factor: 10000 },
  },
  Volume: {
    ml: { label: 'Milliliters (mL)', factor: 0.001 },
    l: { label: 'Liters (L)', factor: 1 },
    gal: { label: 'US Gallons', factor: 3.785411784 },
    cum: { label: 'Cubic Meters (m³)', factor: 1000 },
  },
  Speed: {
    kmh: { label: 'km/h', factor: 1 / 3.6 },
    ms: { label: 'm/s', factor: 1 },
    mph: { label: 'mph', factor: 0.44704 },
    kt: { label: 'Knots', factor: 0.514444 },
  },
  'Data Storage': {
    kb: { label: 'Kilobytes (KB)', factor: 1024 },
    mb: { label: 'Megabytes (MB)', factor: 1048576 },
    gb: { label: 'Gigabytes (GB)', factor: 1073741824 },
    tb: { label: 'Terabytes (TB)', factor: 1099511627776 },
  },
};

export function LinearUnitConverter({
  title,
  units,
  defaultFrom,
  defaultTo,
}: {
  title: string;
  units: Record<string, { label: string; factor: number }>;
  defaultFrom: string;
  defaultTo: string;
}) {
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);

  const n = parseFloat(val);
  const valid = Number.isFinite(n) && n >= 0;
  const output = valid ? (n * units[from].factor) / units[to].factor : null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="number"
          min="0"
          step="any"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          aria-label={`${title} input value`}
        />
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
        >
          {Object.entries(units).map(([k, u]) => (
            <option key={k} value={k}>
              {u.label}
            </option>
          ))}
        </select>
        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
        >
          {Object.entries(units).map(([k, u]) => (
            <option key={k} value={k}>
              {u.label}
            </option>
          ))}
        </select>
      </div>
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="text-xs text-[#FFFFFF]">Result</div>
        <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E] mt-0.5">
          {output !== null ? `${formatNumber(output, output < 0.1 ? 6 : 4)} ${to}` : 'Enter a valid non-negative number'}
        </div>
      </div>
    </div>
  );
}

export function LengthConverter() {
  return <LinearUnitConverter title="Length Converter" units={LENGTH_TO_METERS} defaultFrom="km" defaultTo="mi" />;
}

export function WeightConverter() {
  return <LinearUnitConverter title="Weight Converter (Includes Tola & Troy Ounce)" units={WEIGHT_TO_GRAMS} defaultFrom="tola" defaultTo="g" />;
}

export function GeneralUnitConverter() {
  const [group, setGroup] = useState<keyof typeof GENERAL_UNITS>('Area');
  const units = GENERAL_UNITS[group];
  const keys = Object.keys(units);
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState(keys[0]);
  const [to, setTo] = useState(keys[1]);

  const handleGroupChange = (nextGroup: keyof typeof GENERAL_UNITS) => {
    setGroup(nextGroup);
    const nextKeys = Object.keys(GENERAL_UNITS[nextGroup]);
    setFrom(nextKeys[0]);
    setTo(nextKeys[1] ?? nextKeys[0]);
  };

  const n = parseFloat(val);
  const valid = Number.isFinite(n) && n >= 0 && units[from] && units[to];
  const output = valid ? (n * units[from].factor) / units[to].factor : null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-[#3B82F6]">Unit Converter (Area, Volume, Speed, Data)</h3>
        <div className="flex gap-1">
          {Object.keys(GENERAL_UNITS).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleGroupChange(g as keyof typeof GENERAL_UNITS)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                group === g ? 'bg-[#15803D] text-[#FFFFFF] font-bold' : 'bg-zinc-950 text-[#FFFFFF] border border-zinc-800 hover:border-[#3B82F6]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="number"
          min="0"
          step="any"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
        />
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
        >
          {Object.entries(units).map(([k, u]) => (
            <option key={k} value={k}>
              {u.label}
            </option>
          ))}
        </select>
        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
        >
          {Object.entries(units).map(([k, u]) => (
            <option key={k} value={k}>
              {u.label}
            </option>
          ))}
        </select>
      </div>
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
          {output !== null ? `${formatNumber(output, 4)} ${units[to]?.label}` : 'Enter valid value'}
        </div>
      </div>
    </div>
  );
}

const TIMEZONES = [
  { label: 'Pakistan (PKT - Faisalabad/Lahore/Karachi)', tz: 'Asia/Karachi' },
  { label: 'UAE (GST - Dubai/Abu Dhabi)', tz: 'Asia/Dubai' },
  { label: 'Saudi Arabia (AST - Riyadh)', tz: 'Asia/Riyadh' },
  { label: 'UK (London)', tz: 'Europe/London' },
  { label: 'US Eastern (New York)', tz: 'America/New_York' },
  { label: 'Canada Eastern (Toronto)', tz: 'America/Toronto' },
  { label: 'Turkey (Istanbul)', tz: 'Europe/Istanbul' },
  { label: 'Japan (Tokyo)', tz: 'Asia/Tokyo' },
  { label: 'Singapore', tz: 'Asia/Singapore' },
  { label: 'Australia (Sydney)', tz: 'Australia/Sydney' },
  { label: 'UTC (Universal Coordinated Time)', tz: 'UTC' },
];

export function TimeZoneConverter() {
  const [dateTime, setDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [fromTz, setFromTz] = useState('Asia/Karachi');
  const [toTz, setToTz] = useState('Europe/London');

  const formatInZone = (isoLocal: string, sourceTz: string, targetTz: string): string => {
    try {
      const [datePart, timePart] = isoLocal.split('T');
      if (!datePart || !timePart) return 'Invalid date/time';
      const [y, m, d] = datePart.split('-').map(Number);
      const [hh, mm] = timePart.split(':').map(Number);
      const approxUtc = new Date(Date.UTC(y, m - 1, d, hh, mm));
      const inSource = new Date(approxUtc.toLocaleString('en-US', { timeZone: sourceTz }));
      const diffMs = approxUtc.getTime() - inSource.getTime();
      const trueInstant = new Date(approxUtc.getTime() + diffMs);
      return trueInstant.toLocaleString('en-US', {
        timeZone: targetTz,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      });
    } catch {
      return 'Invalid date/time';
    }
  };

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">Time Zone Converter</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Date &amp; Time</label>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">From Time Zone</label>
          <select
            value={fromTz}
            onChange={(e) => setFromTz(e.target.value)}
            className="w-full px-3 py-2 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
          >
            {TIMEZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">To Time Zone</label>
          <select
            value={toTz}
            onChange={(e) => setToTz(e.target.value)}
            className="w-full px-3 py-2 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
          >
            {TIMEZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="text-xs text-[#FFFFFF]">Converted Local Time</div>
        <div className="text-lg font-bold font-mono text-[#22C55E] mt-1">
          {formatInZone(dateTime, fromTz, toTz)}
        </div>
      </div>
    </div>
  );
}

export function WorldClockWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const clockCities = [
    FEATURED_CITIES[0], // Faisalabad
    FEATURED_CITIES[2], // Karachi
    FEATURED_CITIES[7], // Dubai
    FEATURED_CITIES[9], // Riyadh
    FEATURED_CITIES[11], // London
    FEATURED_CITIES[12], // New York
    FEATURED_CITIES[14], // Tokyo
    FEATURED_CITIES[16], // Sydney
  ];

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#3B82F6]">World Clock</h3>
        <span className="text-xs font-semibold text-[#22C55E]">Live Browser Clock</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {clockCities.map((c) => (
          <div key={c.id} className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-sm font-bold text-[#3B82F6]">{c.name}</div>
            <div className="text-xs text-[#FFFFFF] mb-2">{c.country}</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">
              {now.toLocaleTimeString('en-US', {
                timeZone: c.timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </div>
            <div className="text-[11px] text-[#FFFFFF] mt-0.5">
              {now.toLocaleDateString('en-US', {
                timeZone: c.timezone,
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
