import { Request, Response, NextFunction } from 'express';
import { createAnalysisJob, getJobProgress } from '../services/analyze.service';
import { getDecryptedGithubToken } from '../services/auth.service';

/**
 * POST /analyze
 * Validates repo URL, creates job, enqueues analysis.
 */
export async function startAnalysis(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { repoUrl } = req.body as { repoUrl: string };
    const user = req.user!;

    const decryptedToken = getDecryptedGithubToken(user);
    if (!decryptedToken) {
      res.status(400).json({ data: null, error: 'No GitHub token found. Please reconnect your GitHub account.' });
      return;
    }

    const jobId = await createAnalysisJob(repoUrl, user, decryptedToken);

    res.status(202).json({
      data: { jobId, status: 'PENDING' },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /analyze/:jobId
 * Returns current progress of an analysis job.
 */
export async function getAnalysisProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { jobId } = req.params;
    const progress = await getJobProgress(jobId, req.user!.id);
    res.json({ data: progress, error: null });
  } catch (err) {
    next(err);
  }
}
