import { scoreToColor, scoreToBg } from '@/lib/utils';
import type { SubScores } from 'shared';
import { Activity, GitCommit, ShieldAlert, Zap } from 'lucide-react';

interface Props {
  subScores: SubScores;
}

const cards = [
  { key: 'complexity' as const, label: 'Complexity', icon: Activity, invert: false },
  { key: 'commits' as const, label: 'Commit Health', icon: GitCommit, invert: false },
  { key: 'risk' as const, label: 'Risk Level', icon: ShieldAlert, invert: true },
  { key: 'velocity' as const, label: 'Velocity', icon: Zap, invert: false },
];

export default function SubScoreCards({ subScores }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(({ key, label, icon: Icon, invert }) => {
        const raw = subScores[key];
        const display = invert ? 100 - raw : raw;
        return (
          <div key={key} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</span>
            </div>
            <div className={`text-3xl font-bold mb-2 ${scoreToColor(display)}`}>{raw}</div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${scoreToBg(display)}`}
                style={{ width: `${raw}%`, transition: 'width 0.6s ease' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
