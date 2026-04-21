import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { logger } from '../lib/logger';

/**
 * Global Express error handler.
 * Maps known error types to appropriate HTTP codes.
 * Never exposes stack traces or internal details to clients.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error('Unhandled error', {
    requestId: req.requestId,
    userId: req.user?.id,
    path: req.path,
    err: err instanceof Error ? err.stack : String(err),
  });

  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      data: null,
      error: 'Validation failed',
      meta: { errors: err.errors },
    });
    return;
  }

  // Prisma — record not found
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({ data: null, error: 'Resource not found' });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({ data: null, error: 'Resource already exists' });
      return;
    }
  }

  // Generic app errors with a statusCode property
  if (
    typeof err === 'object' &&
    err !== null &&
    'statusCode' in err &&
    'message' in err
  ) {
    const appErr = err as { statusCode: number; message: string };
    res.status(appErr.statusCode).json({ data: null, error: appErr.message });
    return;
  }

  // Fallback
  res.status(500).json({ data: null, error: 'An unexpected error occurred' });
}
