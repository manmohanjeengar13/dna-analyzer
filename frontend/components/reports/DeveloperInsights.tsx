import Image from 'next/image';
import type { ContributorInsight } from 'shared';
import { Ghost, TrendingDown } from 'lucide-react';

interface Props {
  contributors: ContributorInsight[];
}

export default function DeveloperInsights({ contributors }: Props) {
  if (contributors.length === 0) {
    return <p className="text-sm text-muted-foreground">No contributor data available.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {contributors.map((c) => (
        <div key={c.login} className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-muted shrink-0">
              {c.avatarUrl ? (
                <Image src={c.avatarUrl} alt={c.login} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold">
                  {c.login[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate text-sm">{c.login}</p>
              <p className="text-xs text-muted-foreground">{c.ownershipPercent}% ownership</p>
            </div>
            {c.isGhost && (
              <span className="ml-auto shrink-0" title="Inactive 90+ days">
                <Ghost className="w-4 h-4 text-muted-foreground" />
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md bg-muted p-2">
              <p className="text-muted-foreground">Commits</p>
              <p className="font-semibold text-base">{c.commitCount}</p>
            </div>
            <div className="rounded-md bg-muted p-2">
              <p className="text-muted-foreground">Churn ratio</p>
              <div className="flex items-center gap-1">
                <p className="font-semibold text-base">{c.churnRatio.toFixed(2)}</p>
                {c.churnRatio > 1.5 && <TrendingDown className="w-3 h-3 text-orange-500" />}
              </div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Last active: {c.lastActiveAt ? new Date(c.lastActiveAt).toLocaleDateString() : 'Unknown'}
            {c.isGhost && <span className="ml-1 text-orange-500 font-medium">(ghost)</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
