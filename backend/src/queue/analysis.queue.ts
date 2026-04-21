import Bull from 'bull';
import type { AnalysisJobPayload } from 'shared';
import { logger } from '../lib/logger';
import { createRedisClient } from '../lib/redis';

/** Bull queue for repository analysis jobs. */
export const analysisQueue = new Bull<AnalysisJobPayload>('analysis', {
  createClient: (type, redisOpts) =>
    createRedisClient({
      ...redisOpts,
      connectionName: `analysis-${type}`,
      // Bull's blocking/subscriber clients should not fail commands after a retry cap.
      maxRetriesPerRequest: null,
      lazyConnect: false,
    }),
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      age: 86400, // keep completed jobs for 24 h
    },
    removeOnFail: {
      age: 259200, // keep failed jobs for 72 h
    },
  },
});

analysisQueue.on('error', (err) => {
  logger.error('Analysis queue error', { err: err.stack ?? err.message });
});

/**
 * Enqueue a new analysis job.
 */
export async function addAnalysisJob(payload: AnalysisJobPayload): Promise<void> {
  await analysisQueue.isReady();
  await analysisQueue.add(payload, { jobId: payload.jobId });
  logger.info(`Enqueued analysis job ${payload.jobId} for ${payload.repoOwner}/${payload.repoName}`);
}
