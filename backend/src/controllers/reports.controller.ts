import { Request, Response, NextFunction } from 'express';
import { getUserReports, getReportById, deleteReport } from '../services/reports.service';
import { paginationSchema } from '../validations/common.validation';

/**
 * GET /reports
 * Returns paginated list of reports for the authenticated user.
 */
export async function listReports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, sort } = paginationSchema.parse(req.query);
    const result = await getUserReports(req.user!.id, page, limit, sort);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /reports/:id
 * Returns a single full report.
 */
export async function getReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const report = await getReportById(req.params.id, req.user!.id);
    res.json({ data: report, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /reports/:id
 * Soft-deletes a report.
 */
export async function removeReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await deleteReport(req.params.id, req.user!.id);
    res.json({ data: { deleted: true }, error: null });
  } catch (err) {
    next(err);
  }
}
