import { useEffect, useState } from 'react';
import type { ChartRangeKey, MarketHistoryResponse } from '../types';
import { formatDataModeLabel, formatNumber, formatTimestamp } from '../utils/formatters';
import { SparklineChart } from './SparklineChart';

interface InteractiveMarketChartProps {
  symbols: Array<{ symbol: string; label: string }>;
  defaultRange?: ChartRangeKey;
}

const RANGES: ChartRangeKey[] = ['1D', '1W', '1M', '6M', '1Y'];

export function InteractiveMarketChart({
  symbols,
  defaultRange = '1M',
}: InteractiveMarketChartProps) {
  const [selectedSymbol, setSelectedSymbol] = useState(symbols[0]?.symbol || '');
  const [range, setRange] = useState<ChartRangeKey>(defaultRange);
  const [history, setHistory] = useState<MarketHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (symbols.length > 0 && !symbols.some((s) => s.symbol === selectedSymbol)) {
      setSelectedSymbol(symbols[0].symbol);
    }
  }, [symbols, selectedSymbol]);

  useEffect(() => {
    if (!selectedSymbol) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetch(
      `/api/markets/history?symbol=${encodeURIComponent(selectedSymbol)}&range=${encodeURIComponent(range)}`,
    )
      .then((r) => r.json())
      .then((d: MarketHistoryResponse) => {
        if (!active) return;
        setHistory(d);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setHistory(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSymbol, range]);

  const pts = history?.points ?? [];
  const firstVal = pts[0]?.value;
  const lastVal = pts[pts.length - 1]?.value;
  const periodChangePct =
    typeof firstVal === 'number' && typeof lastVal === 'number' && firstVal > 0
      ? ((lastVal - firstVal) / firstVal) * 100
      : null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {symbols.length > 1 ? (
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              aria-label="Select chart benchmark series"
              className="px-3 py-2 text-xs font-semibold text-[#FFFFFF] bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            >
              {symbols.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm font-bold text-[#3B82F6]">{symbols[0]?.label}</span>
          )}

          {periodChangePct !== null && (
            <span
              className={`text-xs font-mono font-bold tabular-nums ${
                periodChangePct >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
              }`}
            >
              {range} Move: {periodChangePct >= 0 ? '+' : ''}
              {formatNumber(periodChangePct, 2)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg w-fit">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                range === r
                  ? 'bg-[#15803D] text-[#FFFFFF]'
                  : 'text-[#FFFFFF] hover:text-[#3B82F6]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-44 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs text-[#FFFFFF]">
          Loading {range} historical series for {selectedSymbol}...
        </div>
      ) : pts.length > 1 ? (
        <SparklineChart
          data={pts}
          height={180}
          strokeColor={periodChangePct !== null && periodChangePct < 0 ? '#EF4444' : '#22C55E'}
        />
      ) : (
        <div className="h-36 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center px-4 text-center text-xs text-[#FFFFFF]">
          Historical intraday/multi-month series temporarily unavailable for {selectedSymbol} on the {range} interval.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FFFFFF] pt-2 border-t border-zinc-800">
        <span>
          Source: {history?.sourceName || 'Market Feed'} · Status: {formatDataModeLabel(history?.dataMode || 'unavailable')}
        </span>
        <span className="tabular-nums">Updated: {formatTimestamp(history?.lastUpdated)}</span>
      </div>
    </div>
  );
}
