import type { HealthGrade, SubScores } from 'shared';

export interface HealthScoreResult {
  healthScore: number;
  grade: HealthGrade;
  summary: string;
  subScores: SubScores;
}

/**
 * Calculates an overall project health score and letter grade from sub-scores.
 */
export function calculateHealthScore(
  complexityScore: number,
  commitScore: number,
  riskScore: number,
  weeklyVelocity: number,
): HealthScoreResult {
  const velocityScore = Math.min(100, weeklyVelocity * 10);

  const healthScore = Math.round(
    complexityScore * 0.25 +
    commitScore * 0.25 +
    (100 - riskScore) * 0.3 +
    velocityScore * 0.2,
  );

  const grade = scoreToGrade(healthScore);

  const subScores: SubScores = {
    complexity: complexityScore,
    commits: commitScore,
    risk: riskScore,
    velocity: velocityScore,
  };

  const summary = buildSummary(healthScore, grade, subScores);

  return { healthScore, grade, summary, subScores };
}

function scoreToGrade(score: number): HealthGrade {
  if (score >= 90) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

function buildSummary(score: number, grade: HealthGrade, sub: SubScores): string {
  const gradeDesc: Record<HealthGrade, string> = {
    A: 'excellent overall health',
    B: 'good overall health with minor areas for improvement',
    C: 'moderate health requiring attention in several areas',
    D: 'poor health with significant issues to address',
    F: 'critical health issues that need immediate attention',
  };

  const weakest = Object.entries(sub)
    .filter(([k]) => k !== 'risk')
    .sort((a, b) => a[1] - b[1])[0];

  const riskNote =
    sub.risk > 60
      ? 'Risk levels are elevated and should be investigated promptly.'
      : 'Risk levels are within acceptable bounds.';

  return (
    `This repository has ${gradeDesc[grade]} with a health score of ${score}/100. ` +
    `The weakest dimension is ${weakest[0]} (${weakest[1]}/100), which represents the best opportunity for improvement. ` +
    riskNote
  );
}
