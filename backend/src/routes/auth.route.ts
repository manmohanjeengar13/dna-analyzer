import { Router, type Router as ExpressRouter } from 'express';
import { githubCallback, getMe, logout } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router: ExpressRouter = Router();

/** GitHub OAuth callback — called by frontend after OAuth dance */
router.post('/github/callback', githubCallback);

/** Get current user */
router.get('/me', authMiddleware, getMe);

/** Logout */
router.post('/logout', authMiddleware, logout);

export default router;
