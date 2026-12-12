import { formatPercent, formatUSD } from '@/lib/format';
import type { BreakdownSegment } from '@/types/tool';

interface BreakdownBarProps {
  segments: BreakdownSegment[];
  title?: string;
}

export default function BreakdownBar({ segments, title = 'Revenue Allocation' }: BreakdownBarProps) {
  const totalPercent = segments.reduce((sum, seg) => sum + Math.max(0, seg.percent), 0);

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span className="truncate">{title}</span>
        <span className="shrink-0 whitespace-nowrap text-slate-400">Share</span>
      </div>

      <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {segments.map((seg) => {
          const width = totalPercent > 0 ? (Math.max(0, seg.percent) / totalPercent) * 100 : 0;
          if (width <= 0.2) {
            return null;
          }
          return (
            <div
              key={seg.label}
              style={{ width: `${width}%` }}
              title={`${seg.label}: ${formatUSD(seg.amount)} (${formatPercent(seg.percent, 1)})`}
              className={`${seg.colorClass} transition-all duration-200`}
            />
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 xl:grid-cols-1">
        {segments.map((seg) => (
          <div
            key={seg.label}
            className="flex min-w-0 items-baseline justify-between gap-3 text-xs"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-600">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${seg.colorClass}`} />
              <span className="truncate">{seg.label}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
              {formatUSD(seg.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
