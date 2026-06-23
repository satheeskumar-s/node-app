/**
 * Jest setup file for test environment
 */
import { UserCollection } from '../src/db/collections/user.collection';
import { BookingCollection } from '../src/db/collections/booking.collection';

beforeEach(() => {
  UserCollection.clear();
  BookingCollection.clear();
});

afterAll(async () => {
  jest.restoreAllMocks();
});
