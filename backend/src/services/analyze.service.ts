import { prisma } from '../lib/prisma';
import { addAnalysisJob } from '../queue/analysis.queue';
import { encrypt } from '../lib/crypto';
import type { User } from '@prisma/client';
import type { AnalysisJobPayload } from 'shared';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;

/**
 * Parse owner and repo name from a GitHub URL.
 * Throws if the URL is invalid.
 */
export function parseGithubUrl(repoUrl: string): { owner: string; repo: string } {
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error('Invalid GitHub repository URL');
  return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
}

/**
 * Create an AnalysisJob record and enqueue it in Bull.
 */
export async function createAnalysisJob(
  repoUrl: string,
  user: User,
  decryptedGithubToken: string,
): Promise<string> {
  const { owner, repo } = parseGithubUrl(repoUrl);

  const job = await prisma.analysisJob.create({
    data: {
      userId: user.id,
      repoUrl,
      repoOwner: owner,
      repoName: repo,
      status: 'PENDING',
    },
  });

  // Re-encrypt token for the Bull payload (worker will decrypt it)
  const reEncryptedToken = encrypt(decryptedGithubToken, ENCRYPTION_KEY);

  const payload: AnalysisJobPayload = {
    jobId: job.id,
    repoUrl,
    repoOwner: owner,
    repoName: repo,
    userId: user.id,
    githubToken: reEncryptedToken,
  };

  try {
    await addAnalysisJob(payload);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to enqueue analysis job';
    await prisma.analysisJob.update({
      where: { id: job.id },
      data: { status: 'FAILED', errorMsg },
    });
    throw new Error(`Analysis queue is unavailable: ${errorMsg}`);
  }

  return job.id;
}

/**
 * Get the current progress of an analysis job.
 * Throws if the job does not belong to the requesting user.
 */
export async function getJobProgress(jobId: string, userId: string) {
  const job = await prisma.analysisJob.findFirst({
    where: { id: jobId, userId },
    include: { report: { select: { id: true } } },
  });

  if (!job) throw Object.assign(new Error('Job not found'), { statusCode: 404 });

  return {
    jobId: job.id,
    status: job.status,
    progress: job.progress,
    currentStep: job.currentStep ?? '',
    reportId: job.report?.id,
    errorMsg: job.errorMsg ?? undefined,
  };
}
