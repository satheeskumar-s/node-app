/**
 * Test utilities for integration tests
 */
import request, { Agent } from 'supertest';
import { createApp } from '../../src/app';
import { generateTokens } from '../../src/utils/jwt';

export const app = createApp();

/**
 * Helper to create authenticated request with user token
 */
export function authRequest(userId: string, email: string, role: 'admin' | 'user' = 'user'): Agent {
  const tokens = generateTokens({ userId, email, role });
  const agent = request.agent(app);
  return agent.set('Authorization', `Bearer ${tokens.accessToken}`);
}

/**
 * Helper to create unauthenticated request
 */
export function baseRequest(): Agent {
  return request.agent(app);
}
