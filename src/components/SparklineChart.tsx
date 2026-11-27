import { useState } from 'react';
import { formatNumber } from '../utils/formatters';

interface DataPoint {
  label: string;
  value: number;
}

interface SparklineChartProps {
  data: DataPoint[];
  height?: number;
  unitPrefix?: string;
  unitSuffix?: string;
  strokeColor?: string;
}

export function SparklineChart({
  data,
  height = 140,
  unitPrefix = '',
  unitSuffix = '',
  strokeColor = '#34d399',
}: SparklineChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length < 2) {
    return (
      <div className="flex items-center justify-center h-28 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-400">
        Historical chart data unavailable for this series.
      </div>
    );
  }

  const width = 420;
  const padX = 12;
  const padY = 16;
  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const points = data.map((d, idx) => {
    const x = padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - ((d.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `M ${points[0].x.toFixed(1)},${height - padY} L ${points
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' L ')} L ${points[points.length - 1].x.toFixed(1)},${height - padY} Z`;

  const activePoint = hoverIndex !== null ? points[hoverIndex] : points[points.length - 1];

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between text-xs text-zinc-400 mb-2 tabular-nums">
        <span>{activePoint.label}</span>
        <span className="font-mono font-semibold text-emerald-400">
          {unitPrefix}
          {formatNumber(activePoint.value, activePoint.value < 10 ? 4 : 2)}
          {unitSuffix}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Historical trend line chart"
      >
        <defs>
          <linearGradient id="dlh-chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#dlh-chart-fill)" />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {points.map((pt, idx) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIndex === idx ? 4.5 : 2.5}
              fill={hoverIndex === idx ? strokeColor : 'transparent'}
            />
            <rect
              x={pt.x - (width / points.length) / 2}
              y={0}
              width={width / points.length}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHoverIndex(idx)}
              onMouseLeave={() => setHoverIndex(null)}
            />
          </g>
        ))}
      </svg>
      <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1 tabular-nums">
        <span>
          Low: {unitPrefix}
          {formatNumber(minVal, minVal < 10 ? 4 : 2)}
        </span>
        <span>
          High: {unitPrefix}
          {formatNumber(maxVal, maxVal < 10 ? 4 : 2)}
        </span>
      </div>
    </div>
  );
}
