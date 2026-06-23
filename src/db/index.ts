import { env } from '../config/env';
import logger from '../utils/logger';

/**
 * Simulates a MongoDB connection with a fake URI.
 * In a real app, replace this with: mongoose.connect(MONGO_URI)
 */
export async function connectDB(): Promise<void> {
  logger.info('MockDB: Establishing in-memory database connection...');
  // Simulate connection delay
  await new Promise((resolve) => setTimeout(resolve, 100));
  logger.info(`MockDB: Connected [${env.nodeEnv}] — collections ready (users, bookings)`);
}

export async function disconnectDB(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
  logger.info('MockDB: Disconnected');
}
