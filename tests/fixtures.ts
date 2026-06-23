/**
 * Test fixtures and seed helpers
 */
import { UserCollection } from '../src/db/collections/user.collection';
import { BookingCollection } from '../src/db/collections/booking.collection';
import { hashPassword } from '../src/utils/hash';
import { IUser, IBooking } from '../src/types';

/**
 * Seed a test user with optional overrides
 */
export async function seedUser(overrides?: Partial<IUser>): Promise<IUser> {
  const password = await hashPassword('TestPassword@123');
  return UserCollection.create({
    name: 'Test User',
    email: 'testuser@example.com',
    password,
    role: 'user',
    isActive: true,
    ...overrides,
  });
}

/**
 * Seed a test admin with optional overrides
 */
export async function seedAdmin(overrides?: Partial<IUser>): Promise<IUser> {
  const password = await hashPassword('AdminPassword@123');
  return UserCollection.create({
    name: 'Test Admin',
    email: 'testadmin@example.com',
    password,
    role: 'admin',
    isActive: true,
    ...overrides,
  });
}

/**
 * Seed a test booking with optional overrides
 */
export async function seedBooking(userId: string, overrides?: Partial<IBooking>): Promise<IBooking> {
  return BookingCollection.create({
    userId,
    title: 'Test Booking',
    description: 'A test booking',
    startDate: new Date(Date.now() + 86400000), // Tomorrow
    endDate: new Date(Date.now() + 172800000), // Day after tomorrow
    status: 'pending',
    ...overrides,
  });
}
