import { MockCollection, MongoDocument } from '../mockDb';
import { IBooking } from '../../types';

type BookingSeed = Omit<MongoDocument<IBooking>, 'createdAt' | 'updatedAt'>;

const seedBookings: BookingSeed[] = [
  {
    _id: 'seed-booking-001',
    userId: 'seed-user-001',
    title: 'Conference Room A',
    description: 'Weekly team standup',
    startDate: new Date('2026-07-01T09:00:00Z'),
    endDate: new Date('2026-07-01T10:00:00Z'),
    status: 'confirmed',
    location: 'Floor 3, Room A',
    price: 0,
    notes: 'Recurring every Monday',
  },
  {
    _id: 'seed-booking-002',
    userId: 'seed-admin-001',
    title: 'Client Presentation',
    description: 'Q2 results presentation',
    startDate: new Date('2026-07-05T14:00:00Z'),
    endDate: new Date('2026-07-05T16:00:00Z'),
    status: 'pending',
    location: 'Floor 5, Board Room',
    price: 150,
  },
];

export const BookingCollection = new MockCollection<IBooking>('bookings', seedBookings);
