import { prisma } from '../lib/prisma';
import { cacheGet, cacheSet, cacheDel } from '../lib/redis';
import type { Report } from 'shared';

const CACHE_TTL = 3600; // 1 hour

function mapPrismaReport(r: any): Report {
  return {
    id: r.id,
    jobId: r.jobId,
    repoUrl: r.repoUrl,
    repoName: r.repoName,
    repoOwner: r.repoOwner,
    healthScore: r.healthScore,
    grade: r.grade,
    subScores: r.subScores,
    busFactor: r.busFactor,
    topComplexFiles: r.topComplexFiles,
    riskAreas: r.riskAreas,
    contributorInsights: r.contributors,
    activityHeatmap: r.heatmap,
    languageBreakdown: r.languages,
    summary: r.summary,
    createdAt: r.createdAt.toISOString(),
  };
}

/**
 * Fetch paginated list of reports for a user (excludes rawData).
 */
export async function getUserReports(
  userId: string,
  page: number,
  limit: number,
  sort: string,
) {
  const [field, dir] = sort.split('_');
  const orderBy: Record<string, string> = { [field === 'healthScore' ? 'healthScore' : 'createdAt']: dir === 'asc' ? 'asc' : 'desc' };

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where: { userId, deletedAt: null },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        jobId: true,
        repoUrl: true,
        repoName: true,
        repoOwner: true,
        healthScore: true,
        grade: true,
        subScores: true,
        busFactor: true,
        topComplexFiles: true,
        riskAreas: true,
        contributors: true,
        heatmap: true,
        languages: true,
        summary: true,
        createdAt: true,
      },
    }),
    prisma.report.count({ where: { userId, deletedAt: null } }),
  ]);

  return {
    data: reports.map(mapPrismaReport),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
}

/**
 * Fetch a single report by ID (checks Redis cache first).
 * Throws 404 if not found or not owned by userId.
 */
export async function getReportById(id: string, userId: string): Promise<Report & { rawData?: unknown }> {
  const cacheKey = `report:${id}`;
  const cached = await cacheGet<Report>(cacheKey);
  if (cached) return cached;

  const report = await prisma.report.findFirst({
    where: { id, userId, deletedAt: null },
  });

  if (!report) throw Object.assign(new Error('Report not found'), { statusCode: 404 });

  const dto = { ...mapPrismaReport(report), rawData: report.rawData };
  await cacheSet(cacheKey, dto, CACHE_TTL);
  return dto;
}

/**
 * Soft-delete a report by setting deletedAt.
 * Invalidates cache.
 */
export async function deleteReport(id: string, userId: string): Promise<void> {
  const report = await prisma.report.findFirst({ where: { id, userId, deletedAt: null } });
  if (!report) throw Object.assign(new Error('Report not found'), { statusCode: 404 });

  await prisma.report.update({ where: { id }, data: { deletedAt: new Date() } });
  await cacheDel(`report:${id}`);
}
