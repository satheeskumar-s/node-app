/**
 * Unit tests for BookingService
 */
import { bookingService } from '@/services/booking.service';
import { seedUser, seedBooking, seedAdmin } from '../../fixtures';

describe('BookingService', () => {
  describe('list', () => {
    it('should return user bookings only for non-admin', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      await seedBooking(user1._id, { title: 'User1 Booking 1' });
      await seedBooking(user1._id, { title: 'User1 Booking 2' });
      await seedBooking(user2._id, { title: 'User2 Booking' });

      const result = await bookingService.list(user1._id, false);

      expect(result.data).toHaveLength(2);
      expect(result.data[0].userId).toBe(user1._id);
    });

    it('should return all bookings for admin', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      await seedBooking(user1._id, { title: 'User1 Booking' });
      await seedBooking(user2._id, { title: 'User2 Booking' });

      const result = await bookingService.list(user1._id, true);

      expect(result.data.length).toBeGreaterThanOrEqual(2);
    });

    it('should filter by status', async () => {
      const user = await seedUser();
      await seedBooking(user._id, { status: 'pending' });
      await seedBooking(user._id, { status: 'confirmed' });

      const result = await bookingService.list(user._id, false, 1, 10, '', 'confirmed');

      expect(result.data.every((b: any) => b.status === 'confirmed')).toBe(true);
    });
  });

  describe('getById', () => {
    it('should return booking for owner', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const result = await bookingService.getById(booking._id, user._id, false);

      expect(result._id).toBe(booking._id);
    });

    it('should deny access to non-owner', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      const booking = await seedBooking(user1._id);

      await expect(bookingService.getById(booking._id, user2._id, false)).rejects.toThrow(
        'Forbidden',
      );
    });

    it('should allow admin access', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const result = await bookingService.getById(booking._id, 'admin-id', true);

      expect(result._id).toBe(booking._id);
    });
  });

  describe('create', () => {
    it('should create booking with pending status', async () => {
      const user = await seedUser();

      const result = await bookingService.create(user._id, {
        title: 'New Booking',
        description: 'Test',
        startDate: new Date(Date.now() + 86400000),
        endDate: new Date(Date.now() + 172800000),
      });

      expect(result.status).toBe('pending');
      expect(result.userId).toBe(user._id);
    });
  });

  describe('update', () => {
    it('should update booking for owner', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const result = await bookingService.update(booking._id, user._id, false, {
        title: 'Updated Title',
      });

      expect(result.title).toBe('Updated Title');
    });

    it('should deny non-owner update', async () => {
      const user1 = await seedUser();
      const user2 = await seedUser({ email: 'user2@test.com' });
      const booking = await seedBooking(user1._id);

      await expect(
        bookingService.update(booking._id, user2._id, false, { title: 'Hacked' }),
      ).rejects.toThrow('Forbidden');
    });
  });

  describe('cancel', () => {
    it('should cancel booking for owner', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const result = await bookingService.cancel(booking._id, user._id, false);

      expect(result.status).toBe('cancelled');
    });

    it('should allow admin to cancel', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      const result = await bookingService.cancel(booking._id, 'admin-id', true);

      expect(result.status).toBe('cancelled');
    });
  });

  describe('remove', () => {
    it('should delete booking for owner', async () => {
      const user = await seedUser();
      const booking = await seedBooking(user._id);

      await bookingService.remove(booking._id, user._id, false);

      await expect(bookingService.getById(booking._id, user._id, false)).rejects.toThrow();
    });
  });
});
