import Image from 'next/image';
import type { ContributorInsight } from 'shared';

interface Props {
  contributors: ContributorInsight[];
}

export default function ContributorMatrix({ contributors }: Props) {
  const total = contributors.reduce((s, c) => s + c.commitCount, 0) || 1;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wide">
            <th className="text-left py-2 pr-4 font-medium">Contributor</th>
            <th className="text-right py-2 px-2 font-medium">Commits</th>
            <th className="text-right py-2 px-2 font-medium">Ownership</th>
            <th className="text-left py-2 px-2 font-medium">Share</th>
            <th className="text-right py-2 px-2 font-medium">Churn</th>
            <th className="text-right py-2 pl-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {contributors.map((c) => (
            <tr key={c.login} className="border-b border-border hover:bg-muted/30 transition">
              <td className="py-3 pr-4">
                <div className="flex items-center gap-2">
                  <div className="relative w-7 h-7 rounded-full overflow-hidden bg-muted shrink-0">
                    {c.avatarUrl && (
                      <Image src={c.avatarUrl} alt={c.login} fill className="object-cover" />
                    )}
                  </div>
                  <span className="font-medium">{c.login}</span>
                </div>
              </td>
              <td className="text-right py-3 px-2 tabular-nums">{c.commitCount}</td>
              <td className="text-right py-3 px-2 tabular-nums">{c.ownershipPercent}%</td>
              <td className="py-3 px-2 w-28">
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${(c.commitCount / total) * 100}%` }}
                  />
                </div>
              </td>
              <td className="text-right py-3 px-2 tabular-nums">
                <span className={c.churnRatio > 1.5 ? 'text-orange-500 font-medium' : ''}>
                  {c.churnRatio.toFixed(2)}
                </span>
              </td>
              <td className="text-right py-3 pl-2">
                {c.isGhost ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">Ghost</span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">Active</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
