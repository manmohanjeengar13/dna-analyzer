import 'dotenv/config';
import app from './app';
import { startAnalysisWorker } from './queue/analysis.worker';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { redis } from './lib/redis';
import fs from 'fs';

const PORT = parseInt(process.env.PORT ?? '4000', 10);

async function bootstrap(): Promise<void> {
  // Ensure logs directory exists
  if (!fs.existsSync('logs')) fs.mkdirSync('logs');

  // Verify DB connection
  await prisma.$connect();
  logger.info('Database connected');

  // Verify Redis connection
  await redis.connect();

  // Start Bull worker
  startAnalysisWorker();

  // Start HTTP server
  app.listen(PORT, () => {
    logger.info(`Backend listening on port ${PORT} (${process.env.NODE_ENV})`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', { err });
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — shutting down gracefully');
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
});
