/**
 * Risk severity levels for identified issues.
 */
export type RiskSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
/**
 * Overall project health grade.
 */
export type HealthGrade = 'A' | 'B' | 'C' | 'D' | 'F';
/**
 * Dimensional sub-scores that feed into the overall health score.
 */
export interface SubScores {
    /** 0–100: lower is more complex */
    complexity: number;
    /** 0–100: higher is healthier commit hygiene */
    commits: number;
    /** 0–100: higher means more risk */
    risk: number;
    /** 0–100: higher is faster velocity */
    velocity: number;
}
/**
 * A specific file or area flagged as risky.
 */
export interface RiskArea {
    file: string;
    severity: RiskSeverity;
    reason: string;
    metric: string;
}
/**
 * Per-contributor analysis.
 */
export interface ContributorInsight {
    login: string;
    avatarUrl: string;
    commitCount: number;
    linesAdded: number;
    linesDeleted: number;
    /** Ratio of lines deleted to lines added. */
    churnRatio: number;
    lastActiveAt: string;
    /** True if last commit was more than 90 days ago. */
    isGhost: boolean;
    /** Percentage of total commits owned by this contributor. */
    ownershipPercent: number;
}
/**
 * 7×24 commit activity grid for heatmap rendering.
 */
export interface ActivityHeatmap {
    /** [day 0–6][hour 0–23] commit counts */
    grid: number[][];
    peakDay: number;
    peakHour: number;
}
/**
 * Full DNA analysis report.
 */
export interface Report {
    id: string;
    jobId: string;
    repoUrl: string;
    repoName: string;
    repoOwner: string;
    healthScore: number;
    grade: HealthGrade;
    subScores: SubScores;
    busFactor: number;
    topComplexFiles: string[];
    riskAreas: RiskArea[];
    contributorInsights: ContributorInsight[];
    activityHeatmap: ActivityHeatmap;
    languageBreakdown: Record<string, number>;
    summary: string;
    createdAt: string;
}
//# sourceMappingURL=report.d.ts.map