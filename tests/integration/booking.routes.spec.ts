/**
 * Integration tests for Booking API
 */
import { baseRequest, authRequest } from './helpers';
import { seedUser, seedBooking, seedAdmin } from '../fixtures';

describe('Booking Routes (Integration)', () => {
  describe('GET /api/v1/bookings', () => {
    it('should list user bookings', async () => {
      const user = await seedUser();
      await seedBooking(user._id, { title: 'Meeting 1' });
      await seedBooking(user._id, { title: 'Meeting 2' });

      const res = await authRequest(user._id, user.email, 'user')
        .get('/api/v1/bookings');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination).toHaveProperty('total', 2);
    });

    it('should support pagination', async () => {
      const user = await seedUser();
      await seedBooking(user._id);
      await seedBooking(user._id);
      await seedBooking(user._id);

      const res = await authRequest(user._id, user.email, 'user')
        .get('/api/v1/bookings?page=1&limit=2');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.totalPages).toBe(2);
    });

    it('should filter by status', async () => {
      const user = await seedUser();
      await seedBooking(user._id, { status: 'pending' });
      await seedBooking(user._id, { status: 'confirmed' });

      const res = await authRequest(user._id, user.email, 'user')
        .get('/api/v1/bookings?status=confirmed');

      expect(res.status).toBe(200);
      expect(res.body.data.every((b: any) => b.status === 'confirmed')).toBe(true);
    });

    it('should reject unauthenticated request', async () => {
      const res = await baseRequest().get('/api/v1/bookings');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/bookings/:id', () => {
    it('should get own booking', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const res = await authRequest(user._id, user.email, 'user')
        .get(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data._id).toBe(booking._id);
    });

    it('should deny access to other user booking', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      const booking = await seedBooking(user1._id);

      const res = await authRequest(user2._id, user2.email, 'user')
        .get(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to view any booking', async () => {
      const user = await seedUser();
      const admin = await seedAdmin();
      const booking = await seedBooking(user._id);

      const res = await authRequest(admin._id, admin.email, 'admin')
        .get(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data._id).toBe(booking._id);
    });
  });

  describe('POST /api/v1/bookings', () => {
    it('should create booking', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .post('/api/v1/bookings')
        .send({
          title: 'New Booking',
          description: 'Test booking',
          startDate: new Date(Date.now() + 86400000).toISOString(),
          endDate: new Date(Date.now() + 172800000).toISOString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.data.userId).toBe(user._id);
      expect(res.body.data.status).toBe('pending');
    });

    it('should validate required fields', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .post('/api/v1/bookings')
        .send({ title: 'Incomplete' });

      expect(res.status).toBe(422);
    });

    it('should validate date order', async () => {
      const user = await seedUser();

      const res = await authRequest(user._id, user.email, 'user')
        .post('/api/v1/bookings')
        .send({
          title: 'Invalid Dates',
          description: 'End before start',
          startDate: new Date(Date.now() + 172800000).toISOString(),
          endDate: new Date(Date.now() + 86400000).toISOString(),
        });

      expect(res.status).toBe(422);
    });

    it('should reject unauthenticated request', async () => {
      const res = await baseRequest()
        .post('/api/v1/bookings')
        .send({
          title: 'Test',
          description: 'Test',
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
        });

      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/v1/bookings/:id', () => {
    it('should update own booking', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const res = await authRequest(user._id, user.email, 'user')
        .put(`/api/v1/bookings/${booking._id}`)
        .send({ title: 'Updated Title' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Title');
    });

    it('should deny non-owner update', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      const booking = await seedBooking(user1._id);

      const res = await authRequest(user2._id, user2.email, 'user')
        .put(`/api/v1/bookings/${booking._id}`)
        .send({ title: 'Hacked' });

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/v1/bookings/:id/cancel', () => {
    it('should cancel own booking', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const res = await authRequest(user._id, user.email, 'user')
        .patch(`/api/v1/bookings/${booking._id}/cancel`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
    });

    it('should allow admin to cancel', async () => {
      const user = await seedUser();
      const admin = await seedAdmin();
      const booking = await seedBooking(user._id);

      const res = await authRequest(admin._id, admin.email, 'admin')
        .patch(`/api/v1/bookings/${booking._id}/cancel`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
    });
  });

  describe('DELETE /api/v1/bookings/:id', () => {
    it('should delete own booking', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const res = await authRequest(user._id, user.email, 'user')
        .delete(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(200);
    });

    it('should deny non-owner delete', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      const booking = await seedBooking(user1._id);

      const res = await authRequest(user2._id, user2.email, 'user')
        .delete(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to delete', async () => {
      const user = await seedUser();
      const admin = await seedAdmin();
      const booking = await seedBooking(user._id);

      const res = await authRequest(admin._id, admin.email, 'admin')
        .delete(`/api/v1/bookings/${booking._id}`);

      expect(res.status).toBe(200);
    });
  });
});
