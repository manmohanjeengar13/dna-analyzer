import { Router, type Router as ExpressRouter } from 'express';
import { listReports, getReport, removeReport } from '../controllers/reports.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router: ExpressRouter = Router();

router.use(authMiddleware);

/** GET /reports — paginated report list */
router.get('/', listReports);

/** GET /reports/:id — full report */
router.get('/:id', getReport);

/** DELETE /reports/:id — soft delete */
router.delete('/:id', removeReport);

export default router;
