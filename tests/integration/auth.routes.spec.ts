/**
 * Integration tests for Auth API
 */
import { baseRequest, authRequest } from './helpers';
import { seedUser } from '../fixtures';
import { hashPassword } from '../../src/utils/hash';
import { UserCollection } from '../../src/db/collections/user.collection';
import { generateTokens } from '../../src/utils/jwt';

describe('Auth Routes (Integration)', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register new user successfully', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/register')
        .send({
          name: 'New User',
          email: 'newuser@test.com',
          password: 'SecurePass@123',
          phone: '+1-555-1234',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('tokens');
      expect(res.body.data.user.email).toBe('newuser@test.com');
      expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('should validate required fields', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/register')
        .send({ name: 'Incomplete' });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should validate email format', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/register')
        .send({
          name: 'Bad Email',
          email: 'not-an-email',
          password: 'Pass@123',
        });

      expect(res.status).toBe(422);
    });

    it('should validate password strength', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/register')
        .send({
          name: 'Weak Password',
          email: 'weakpass@test.com',
          password: 'weak',
        });

      expect(res.status).toBe(422);
    });

    it('should reject duplicate email', async () => {
      await seedUser({ email: 'duplicate@test.com' });

      const res = await baseRequest()
        .post('/api/v1/auth/register')
        .send({
          name: 'Another User',
          email: 'duplicate@test.com',
          password: 'Pass@123',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const hashed = await hashPassword('CorrectPass@123');
      await UserCollection.create({
        name: 'Login Test',
        email: 'login@test.com',
        password: hashed,
        role: 'user',
        isActive: true,
      });

      const res = await baseRequest()
        .post('/api/v1/auth/login')
        .send({
          email: 'login@test.com',
          password: 'CorrectPass@123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('tokens');
      expect(res.body.data.user.email).toBe('login@test.com');
    });

    it('should reject invalid email', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'AnyPass@123',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject wrong password', async () => {
      const hashed = await hashPassword('CorrectPass@123');
      await UserCollection.create({
        name: 'Login Test',
        email: 'wrongpass@test.com',
        password: hashed,
        role: 'user',
        isActive: true,
      });

      const res = await baseRequest()
        .post('/api/v1/auth/login')
        .send({
          email: 'wrongpass@test.com',
          password: 'WrongPass@123',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return user profile when authenticated', async () => {
      const user = await seedUser({ email: 'profile@test.com' });

      const res = await authRequest(user._id, user.email, 'user')
        .get('/api/v1/auth/me');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        _id: user._id,
        email: 'profile@test.com',
      });
      expect(res.body.data).not.toHaveProperty('password');
    });

    it('should reject unauthenticated request', async () => {
      const res = await baseRequest().get('/api/v1/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .post('/api/v1/auth/logout');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject unauthenticated logout', async () => {
      const res = await baseRequest().post('/api/v1/auth/logout');

      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should refresh tokens', async () => {
      const user = await seedUser();
      const tokens = generateTokens({ userId: user._id, email: user.email, role: 'user' });

      const res = await baseRequest()
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: tokens.refreshToken });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
    });

    it('should reject invalid refresh token', async () => {
      const res = await baseRequest()
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid.token.here' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
