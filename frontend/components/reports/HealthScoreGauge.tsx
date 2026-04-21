'use client';

import { scoreToColor, gradeToVariant } from '@/lib/utils';
import type { HealthGrade } from 'shared';

interface Props {
  score: number;
  grade: HealthGrade;
  size?: number;
}

export default function HealthScoreGauge({ score, grade, size = 180 }: Props) {
  const r = size * 0.38;
  const cx = size / 2;
  const cy = size * 0.54;
  const circumference = Math.PI * r;
  const clampedScore = Math.max(0, Math.min(100, score));
  const dash = (clampedScore / 100) * circumference;

  const strokeColor =
    score >= 80 ? '#22c55e'
    : score >= 60 ? '#3b82f6'
    : score >= 40 ? '#eab308'
    : score >= 20 ? '#f97316'
    : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size * 0.58} viewBox={`0 0 ${size} ${size * 0.58}`}>
        {/* Track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={size * 0.065}
          strokeLinecap="round"
          className="text-muted"
        />
        {/* Fill */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth={size * 0.065}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        {/* Score text */}
        <text
          x={cx}
          y={cy - size * 0.08}
          textAnchor="middle"
          fontSize={size * 0.18}
          fontWeight="bold"
          fill={strokeColor}
        >
          {clampedScore}
        </text>
        <text
          x={cx}
          y={cy + size * 0.06}
          textAnchor="middle"
          fontSize={size * 0.08}
          fill="#94a3b8"
        >
          / 100
        </text>
      </svg>

      <span className={`inline-flex items-center px-3 py-1 rounded-full border text-sm font-bold ${gradeToVariant(grade)}`}>
        Grade {grade}
      </span>
    </div>
  );
}
