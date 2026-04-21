'use client';

import type { ActivityHeatmap } from 'shared';

interface Props {
  heatmap: ActivityHeatmap;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) =>
  i === 0 ? '12a' : i < 12 ? `${i}a` : i === 12 ? '12p' : `${i - 12}p`,
);

function cellColor(count: number, max: number): string {
  if (count === 0) return 'bg-muted';
  const ratio = count / max;
  if (ratio > 0.75) return 'bg-blue-600';
  if (ratio > 0.5) return 'bg-blue-400';
  if (ratio > 0.25) return 'bg-blue-300';
  return 'bg-blue-200';
}

export default function ActivityGrid({ heatmap }: Props) {
  const { grid, peakDay, peakHour } = heatmap;
  const max = Math.max(1, ...grid.flat());

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3">Commit Activity by Hour &amp; Day</h3>
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Hour labels */}
          <div className="flex ml-10 mb-1">
            {HOURS.map((h, i) =>
              i % 3 === 0 ? (
                <div key={i} className="text-xs text-muted-foreground" style={{ width: 16 }}>{h}</div>
              ) : (
                <div key={i} style={{ width: 16 }} />
              ),
            )}
          </div>
          {/* Grid rows */}
          {grid.map((row, d) => (
            <div key={d} className="flex items-center gap-0.5 mb-0.5">
              <span className="text-xs text-muted-foreground w-9 shrink-0">{DAYS[d]}</span>
              {row.map((count, h) => (
                <div
                  key={h}
                  title={`${DAYS[d]} ${HOURS[h]}: ${count} commits`}
                  className={`rounded-sm transition-colors ${cellColor(count, max)} ${d === peakDay && h === peakHour ? 'ring-1 ring-primary' : ''}`}
                  style={{ width: 14, height: 14 }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        Peak: {DAYS[peakDay]} at {HOURS[peakHour]}
      </p>
    </div>
  );
}
