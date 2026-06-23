import { createApp } from './app';
import { connectDB } from './db';
import { env } from './config/env';
import logger from './utils/logger';

async function bootstrap(): Promise<void> {
  try {
    await connectDB();

    const app = createApp();

    const server = app.listen(env.port, () => {
      logger.info(`Server running on http://localhost:${env.port} [${env.nodeEnv}]`);
      logger.info('API base: /api/v1');
      logger.info('Routes: /auth  /users  /bookings  /health');
    });

    // ─── Graceful shutdown ─────────────────────────────────────────────────
    const shutdown = (signal: string) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(async () => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled rejection:', reason);
      shutdown('unhandledRejection');
    });

    process.on('uncaughtException', (err) => {
      logger.error('Uncaught exception:', err);
      shutdown('uncaughtException');
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();
