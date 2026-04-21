interface Props {
  languages: Record<string, number>;
}

const COLORS = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-pink-500', 'bg-cyan-500'];

export default function LanguageBreakdown({ languages }: Props) {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  const sorted = Object.entries(languages).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Language Breakdown</h3>
      {/* Stacked bar */}
      <div className="flex h-3 rounded-full overflow-hidden gap-px">
        {sorted.map(([lang, bytes], i) => (
          <div
            key={lang}
            className={COLORS[i % COLORS.length]}
            style={{ width: `${(bytes / total) * 100}%` }}
            title={`${lang}: ${((bytes / total) * 100).toFixed(1)}%`}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {sorted.slice(0, 7).map(([lang, bytes], i) => (
          <div key={lang} className="flex items-center gap-1.5 text-xs">
            <div className={`w-2.5 h-2.5 rounded-full ${COLORS[i % COLORS.length]}`} />
            <span className="font-medium">{lang}</span>
            <span className="text-muted-foreground">{((bytes / total) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
