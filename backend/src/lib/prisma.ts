import { PrismaClient } from '@prisma/client';
import { logger } from './logger';

declare global {
  // Prevent multiple Prisma instances in development hot-reload
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

/** Singleton Prisma client. */
export const prisma: PrismaClient =
  global.__prisma ??
  new PrismaClient({
    log: [
      { level: 'warn', emit: 'event' },
      { level: 'error', emit: 'event' },
    ],
  });

prisma.$on('warn' as never, (e: unknown) => {
  logger.warn('Prisma warning', { event: e });
});

prisma.$on('error' as never, (e: unknown) => {
  logger.error('Prisma error', { event: e });
});

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
