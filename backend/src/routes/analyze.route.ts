import { Router, type Router as ExpressRouter } from 'express';
import { startAnalysis, getAnalysisProgress } from '../controllers/analyze.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createRateLimit } from '../middleware/rateLimit.middleware';
import { analyzeBodySchema } from '../validations/analyze.validation';

const router: ExpressRouter = Router();

const analyzeRateLimit = createRateLimit(
  (req) => `analyze:${req.user?.id ?? req.ip ?? 'anon'}`,
  5,
  3600, // 5 requests per hour
);

/** POST /analyze — submit a new analysis job */
router.post(
  '/',
  authMiddleware,
  analyzeRateLimit,
  validate(analyzeBodySchema),
  startAnalysis,
);

/** GET /analyze/:jobId — poll job progress */
router.get('/:jobId', authMiddleware, getAnalysisProgress);

export default router;
