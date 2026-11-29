import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import type { CurrencyHistoryResponse, CurrencyResponse } from '../types';
import { formatNumber, formatTimestamp } from '../utils/formatters';
import { SparklineChart } from './SparklineChart';

const POPULAR_CURRENCIES = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'EUR', name: 'Euro' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'CHF', name: 'Swiss Franc' },
];

interface CurrencyConverterWidgetProps {
  showHistoryChart?: boolean;
}

export function CurrencyConverterWidget({ showHistoryChart = true }: CurrencyConverterWidgetProps) {
  const [amount, setAmount] = useState<string>('100');
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('PKR');
  const [currencySearch, setCurrencySearch] = useState<string>('');
  const [fxData, setFxData] = useState<CurrencyResponse | null>(null);
  const [historyData, setHistoryData] = useState<CurrencyHistoryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadRates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/currency?base=USD');
      const json = (await res.json()) as CurrencyResponse;
      setFxData(json);
    } catch {
      setFxData({
        base: 'USD',
        rates: {},
        sourceName: 'ExchangeRate-API Open Feed',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
        error: 'Unable to load currency exchange rates.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  useEffect(() => {
    if (!showHistoryChart) return;
    let active = true;
    fetch(`/api/currency/history?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
      .then((r) => r.json())
      .then((d: CurrencyHistoryResponse) => {
        if (active) setHistoryData(d);
      })
      .catch(() => {
        if (active) setHistoryData(null);
      });
    return () => {
      active = false;
    };
  }, [from, to, showHistoryChart]);

  const allCurrencyCodes = useMemo(() => {
    const codesFromApi = Object.keys(fxData?.rates ?? {});
    const merged = Array.from(new Set([...POPULAR_CURRENCIES.map((c) => c.code), ...codesFromApi])).sort();
    if (!currencySearch.trim()) return merged;
    const q = currencySearch.trim().toLowerCase();
    return merged.filter((code) => {
      const label = POPULAR_CURRENCIES.find((p) => p.code === code)?.name.toLowerCase() ?? '';
      return code.toLowerCase().includes(q) || label.includes(q);
    });
  }, [fxData, currencySearch]);

  const convertedValue = useMemo(() => {
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < 0 || !fxData?.rates) return null;
    const fromRate = fxData.rates[from];
    const toRate = fxData.rates[to];
    if (!fromRate || !toRate) return null;
    return (num / fromRate) * toRate;
  }, [amount, from, to, fxData]);

  const unitRate = useMemo(() => {
    if (!fxData?.rates) return null;
    const fromRate = fxData.rates[from];
    const toRate = fxData.rates[to];
    if (!fromRate || !toRate) return null;
    return toRate / fromRate;
  }, [from, to, fxData]);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#3B82F6]">Live Currency Converter</h3>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Source: {fxData?.sourceName ?? 'Loading...'} · Updated: {formatTimestamp(fxData?.lastUpdated)}
          </p>
        </div>
        <button
          type="button"
          onClick={loadRates}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FFFFFF] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#22C55E] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {fxData?.dataMode === 'unavailable' ? (
        <div className="p-4 rounded-lg border border-[#EF4444]/60 bg-zinc-950 text-sm text-[#EF4444]">
          Currency feed unavailable: {fxData.error || 'Cannot reach live exchange provider right now.'}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label htmlFor="fx-amount" className="block text-xs font-medium text-[#FFFFFF] mb-1.5">
                Amount
              </label>
              <input
                id="fx-amount"
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="fx-from" className="block text-xs font-medium text-[#FFFFFF] mb-1.5">
                From Currency
              </label>
              <select
                id="fx-from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {allCurrencyCodes.map((code) => {
                  const label = POPULAR_CURRENCIES.find((p) => p.code === code)?.name;
                  return (
                    <option key={code} value={code}>
                      {code} {label ? `— ${label}` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                type="button"
                onClick={swap}
                aria-label="Swap currencies"
                className="p-2.5 rounded-lg border border-zinc-700 bg-zinc-950 hover:border-[#22C55E] text-[#22C55E] transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-4">
              <label htmlFor="fx-to" className="block text-xs font-medium text-[#FFFFFF] mb-1.5">
                To Currency
              </label>
              <select
                id="fx-to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {allCurrencyCodes.map((code) => {
                  const label = POPULAR_CURRENCIES.find((p) => p.code === code)?.name;
                  return (
                    <option key={code} value={code}>
                      {code} {label ? `— ${label}` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-zinc-800">
            <div>
              <div className="text-xs text-[#FFFFFF]">Converted Result</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#22C55E] mt-0.5">
                {convertedValue !== null ? `${formatNumber(convertedValue, 2)} ${to}` : '—'}
              </div>
              {unitRate !== null && (
                <div className="text-xs text-[#FFFFFF] font-mono tabular-nums mt-1">
                  1 {from} = {formatNumber(unitRate, 4)} {to}
                </div>
              )}
            </div>

            <div className="sm:w-56">
              <label htmlFor="fx-filter" className="block text-xs text-[#FFFFFF] mb-1">
                Filter currency list
              </label>
              <input
                id="fx-filter"
                type="text"
                value={currencySearch}
                onChange={(e) => setCurrencySearch(e.target.value)}
                placeholder="Type code (e.g. PKR, AED)"
                className="w-full px-3 py-1.5 text-xs text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>
          </div>
        </>
      )}

      {showHistoryChart && (
        <div className="pt-4 border-t border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-bold text-[#3B82F6]">
              30-Day Historical Trend ({from} to {to})
            </h4>
            <span className="text-xs text-[#FFFFFF]">{historyData?.sourceName ?? 'ECB Reference'}</span>
          </div>
          {historyData && historyData.series.length > 1 ? (
            <SparklineChart
              data={historyData.series.map((s) => ({ label: s.date, value: s.rate }))}
              unitSuffix={` ${to}`}
            />
          ) : (
            <p className="text-xs text-[#FFFFFF] bg-zinc-950 border border-zinc-800 rounded-lg p-3">
              {historyData?.note ||
                'Historical 30-day ECB reference series is available for major central bank pairs (EUR, USD, GBP, JPY, CAD, AUD, CHF, SGD, TRY).'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
