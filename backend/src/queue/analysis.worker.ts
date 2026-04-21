import { analysisQueue } from './analysis.queue';
import { runAnalysisPipeline } from '../analyzers';
import { prisma } from '../lib/prisma';
import { decrypt } from '../lib/crypto';
import { logger } from '../lib/logger';
import type { AnalysisJobPayload } from 'shared';
import type Bull from 'bull';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;

/**
 * Start processing the analysis queue with concurrency of 3.
 */
export function startAnalysisWorker(): void {
  analysisQueue.process(3, async (job: Bull.Job<AnalysisJobPayload>) => {
    const { jobId, repoOwner, repoName, githubToken } = job.data;

    logger.info(`Worker picked up job ${jobId}`);

    // Mark as RUNNING
    await prisma.analysisJob.update({
      where: { id: jobId },
      data: { status: 'RUNNING', progress: 0, currentStep: 'Starting analysis' },
    });

    // Decrypt the stored GitHub token
    let decryptedToken: string;
    try {
      decryptedToken = decrypt(githubToken, ENCRYPTION_KEY);
    } catch {
      await prisma.analysisJob.update({
        where: { id: jobId },
        data: { status: 'FAILED', errorMsg: 'Failed to decrypt GitHub token' },
      });
      throw new Error('Token decryption failed');
    }

    /** Updates job progress in DB and Bull job progress. */
    const updateProgress = async (progress: number, step: string): Promise<void> => {
      await Promise.all([
        prisma.analysisJob.update({
          where: { id: jobId },
          data: { progress, currentStep: step },
        }),
        job.progress(progress),
      ]);
    };

    await runAnalysisPipeline(jobId, repoOwner, repoName, decryptedToken, updateProgress);
  });

  analysisQueue.on('completed', (job) => {
    logger.info(`Job ${job.id} completed successfully`);
  });

  analysisQueue.on('failed', (job, err) => {
    logger.error(`Job ${job?.id} failed: ${err.message}`);
  });

  analysisQueue.on('stalled', (job) => {
    logger.warn(`Job ${job.id} stalled`);
  });

  logger.info('Analysis worker started (concurrency: 3)');
}
