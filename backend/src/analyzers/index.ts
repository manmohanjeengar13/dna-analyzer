import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { cacheSet } from '../lib/redis';
import { logger } from '../lib/logger';
import {
  getRepoMetadata,
  getLanguages,
  getCommits,
  getFileTree,
  getContributors,
} from '../services/github.service';
import { analyzeComplexity } from './complexity.analyzer';
import { analyzeCommitPatterns } from './commitPattern.analyzer';
import { analyzeRisk } from './risk.analyzer';
import { analyzeDeveloperBehavior } from './developerBehavior.analyzer';
import { calculateHealthScore } from './healthScore.calculator';
import type { Report } from 'shared';

export type ProgressUpdater = (progress: number, step: string) => Promise<void>;

function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

/**
 * Runs the full 7-step analysis pipeline for a given repository.
 * Updates job progress in the DB at each step via the updater callback.
 */
export async function runAnalysisPipeline(
  jobId: string,
  repoOwner: string,
  repoName: string,
  githubToken: string,
  updateProgress: ProgressUpdater,
): Promise<void> {
  try {
    // ── Step 1: Repository metadata ──────────────────────────────────────────
    await updateProgress(5, 'Fetching repository metadata');
    logger.info(`[${jobId}] Step 1: fetching metadata for ${repoOwner}/${repoName}`);

    const [repoMeta, languageBreakdown] = await Promise.all([
      getRepoMetadata(repoOwner, repoName, githubToken),
      getLanguages(repoOwner, repoName, githubToken),
    ]);

    // ── Step 2: File complexity ───────────────────────────────────────────────
    await updateProgress(20, 'Analyzing file complexity');
    logger.info(`[${jobId}] Step 2: analyzing file complexity`);

    const tree = await getFileTree(repoOwner, repoName, repoMeta.defaultBranch, githubToken);
    const complexityResult = analyzeComplexity(tree, languageBreakdown);

    // ── Step 3: Commit patterns ───────────────────────────────────────────────
    await updateProgress(45, 'Analyzing commit patterns');
    logger.info(`[${jobId}] Step 3: analyzing commit patterns`);

    const commits = await getCommits(repoOwner, repoName, 500, githubToken);
    const commitResult = analyzeCommitPatterns(commits);

    // ── Step 4: Risk areas ────────────────────────────────────────────────────
    await updateProgress(65, 'Identifying risk areas');
    logger.info(`[${jobId}] Step 4: identifying risk areas`);

    const riskResult = analyzeRisk(commits, tree);

    // ── Step 5: Developer behavior ────────────────────────────────────────────
    await updateProgress(80, 'Profiling developer behavior');
    logger.info(`[${jobId}] Step 5: profiling developer behavior`);

    const contributors = await getContributors(repoOwner, repoName, githubToken);
    const devResult = analyzeDeveloperBehavior(commits, contributors);

    // ── Step 6: Health score ──────────────────────────────────────────────────
    await updateProgress(95, 'Calculating health score');
    logger.info(`[${jobId}] Step 6: calculating health score`);

    const healthResult = calculateHealthScore(
      complexityResult.complexityScore,
      commitResult.commitScore,
      riskResult.riskScore,
      commitResult.weeklyVelocity,
    );

    // ── Step 7: Save report ───────────────────────────────────────────────────
    await updateProgress(98, 'Saving report');
    logger.info(`[${jobId}] Step 7: saving report to DB`);

    const job = await prisma.analysisJob.findUniqueOrThrow({ where: { id: jobId } });

    const rawData = {
      repoMeta,
      complexityResult,
      commitResult,
      riskResult,
      devResult,
      healthResult,
    };

    const report = await prisma.report.create({
      data: {
        jobId,
        userId: job.userId,
        repoUrl: repoMeta.url,
        repoName: repoMeta.name,
        repoOwner: repoMeta.fullName.split('/')[0],
        healthScore: healthResult.healthScore,
        grade: healthResult.grade,
        subScores: toPrismaJson(healthResult.subScores),
        busFactor: commitResult.busFactor,
        riskAreas: toPrismaJson(riskResult.riskAreas),
        contributors: toPrismaJson(devResult.contributorInsights),
        heatmap: toPrismaJson(commitResult.activityHeatmap),
        languages: toPrismaJson(languageBreakdown),
        topComplexFiles: toPrismaJson(complexityResult.topComplexFiles),
        summary: healthResult.summary,
        rawData: toPrismaJson(rawData),
      },
    });

    // Cache report for 1 hour (include rawData so it matches reports.service cache shape)
    await cacheSet(`report:${report.id}`, { ...mapReportToDto(report, healthResult, commitResult, devResult), rawData: toPrismaJson(rawData) }, 3600);

    // Mark job completed
    await prisma.analysisJob.update({
      where: { id: jobId },
      data: { status: 'COMPLETED', progress: 100, currentStep: 'Complete' },
    });

    logger.info(`[${jobId}] Analysis complete — report ${report.id}`);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    logger.error(`[${jobId}] Analysis failed: ${errorMsg}`);

    await prisma.analysisJob.update({
      where: { id: jobId },
      data: { status: 'FAILED', errorMsg },
    });

    throw err;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapReportToDto(report: any, healthResult: any, commitResult: any, devResult: any): Report {
  return {
    id: report.id,
    jobId: report.jobId,
    repoUrl: report.repoUrl,
    repoName: report.repoName,
    repoOwner: report.repoOwner,
    healthScore: report.healthScore,
    grade: report.grade,
    subScores: report.subScores,
    busFactor: report.busFactor,
    topComplexFiles: report.topComplexFiles,
    riskAreas: report.riskAreas,
    contributorInsights: devResult.contributorInsights,
    activityHeatmap: commitResult.activityHeatmap,
    languageBreakdown: report.languages,
    summary: report.summary,
    createdAt: report.createdAt.toISOString(),
  };
}
