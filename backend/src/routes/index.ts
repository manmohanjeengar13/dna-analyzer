import { Router, type Router as ExpressRouter } from 'express';
import authRoutes from './auth.route';
import analyzeRoutes from './analyze.route';
import reportsRoutes from './reports.route';
import githubRoutes from './github.route';

const router: ExpressRouter = Router();

router.use('/auth', authRoutes);
router.use('/analyze', analyzeRoutes);
router.use('/reports', reportsRoutes);
router.use('/github', githubRoutes);

export default router;
