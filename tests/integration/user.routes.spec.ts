/**
 * Integration tests for User API
 */
import { baseRequest, authRequest } from './helpers';
import { seedUser, seedAdmin } from '../fixtures';

describe('User Routes (Integration)', () => {
  describe('GET /api/v1/users', () => {
    it('should list users for admin', async () => {
      const admin = await seedAdmin();
      await seedUser({ email: 'user1@test.com' });
      await seedUser({ email: 'user2@test.com' });

      const res = await authRequest(admin._id, admin.email, 'admin')
        .get('/api/v1/users');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
      expect(res.body.pagination).toBeDefined();
    });

    it('should reject non-admin access', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .get('/api/v1/users');

      expect(res.status).toBe(403);
    });

    it('should support pagination', async () => {
      const admin = await seedAdmin();
      await seedUser({ email: 'user1@test.com' });
      await seedUser({ email: 'user2@test.com' });

      const res = await authRequest(admin._id, admin.email, 'admin')
        .get('/api/v1/users?page=1&limit=1');

      expect(res.status).toBe(200);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(1);
    });
  });

  describe('GET /api/v1/users/:id', () => {
    it('should get user for admin', async () => {
      const admin = await seedAdmin();
      const user = await seedUser({ email: 'getuser@test.com' });

      const res = await authRequest(admin._id, admin.email, 'admin')
        .get(`/api/v1/users/${user._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('getuser@test.com');
    });

    it('should reject non-admin access', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });

      const res = await authRequest(user1._id, user1.email, 'user')
        .get(`/api/v1/users/${user2._id}`);

      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/v1/users', () => {
    it('should create user for admin', async () => {
      const admin = await seedAdmin();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .post('/api/v1/users')
        .send({
          name: 'New User',
          email: 'createuser@test.com',
          password: 'NewPass@123',
          role: 'user',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.email).toBe('createuser@test.com');
    });

    it('should validate required fields', async () => {
      const admin = await seedAdmin();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .post('/api/v1/users')
        .send({
          name: 'Incomplete',
        });

      expect(res.status).toBe(422);
    });

    it('should reject duplicate email', async () => {
      const admin = await seedAdmin();
      await seedUser({ email: 'duplicate@test.com' });

      const res = await authRequest(admin._id, admin.email, 'admin')
        .post('/api/v1/users')
        .send({
          name: 'User',
          email: 'duplicate@test.com',
          password: 'Pass@123',
          role: 'user',
        });

      expect(res.status).toBe(409);
    });

    it('should reject non-admin access', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .post('/api/v1/users')
        .send({
          name: 'Hacker',
          email: 'hacker@test.com',
          password: 'Hack@123',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/v1/users/:id', () => {
    it('should update user for admin', async () => {
      const admin = await seedAdmin();
      const user = await seedUser();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .put(`/api/v1/users/${user._id}`)
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Updated Name');
    });

    it('should reject non-admin access', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });

      const res = await authRequest(user1._id, user1.email, 'user')
        .put(`/api/v1/users/${user2._id}`)
        .send({ name: 'Hacked' });

      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent user', async () => {
      const admin = await seedAdmin();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .put('/api/v1/users/nonexistent')
        .send({ name: 'Test' });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/users/:id', () => {
    it('should delete user for admin', async () => {
      const admin = await seedAdmin();
      const user = await seedUser();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .delete(`/api/v1/users/${user._id}`);

      expect(res.status).toBe(200);
    });

    it('should reject non-admin access', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });

      const res = await authRequest(user1._id, user1.email, 'user')
        .delete(`/api/v1/users/${user2._id}`);

      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent user', async () => {
      const admin = await seedAdmin();

      const res = await authRequest(admin._id, admin.email, 'admin')
        .delete('/api/v1/users/nonexistent');

      expect(res.status).toBe(404);
    });
  });
});
