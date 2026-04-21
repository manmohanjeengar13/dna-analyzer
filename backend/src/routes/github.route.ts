import { Router, type Router as ExpressRouter } from 'express';
import { searchRepos } from '../controllers/github.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router: ExpressRouter = Router();

router.use(authMiddleware);

/** GET /github/search?q=term */
router.get('/search', searchRepos);

export default router;
