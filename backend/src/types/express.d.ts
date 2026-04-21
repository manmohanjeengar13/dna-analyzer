import { User } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Authenticated user attached by auth middleware. */
      user?: User;
      /** UUID request ID attached by request logger middleware. */
      requestId?: string;
    }
  }
}

export {};
