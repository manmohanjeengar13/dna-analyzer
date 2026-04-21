/**
 * Possible states for an analysis job.
 */
export type JobStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
/**
 * Live progress snapshot polled by the frontend.
 */
export interface AnalysisProgress {
    jobId: string;
    status: JobStatus;
    /** 0–100 integer representing pipeline completion. */
    progress: number;
    currentStep: string;
    /** Populated once job reaches COMPLETED status. */
    reportId?: string;
    /** Populated when job reaches FAILED status. */
    errorMsg?: string;
}
/**
 * Payload stored in the Bull job data envelope.
 */
export interface AnalysisJobPayload {
    jobId: string;
    repoUrl: string;
    repoOwner: string;
    repoName: string;
    userId: string;
    githubToken: string;
}
//# sourceMappingURL=analysis.d.ts.map