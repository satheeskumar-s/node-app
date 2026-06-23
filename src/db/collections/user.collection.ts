import bcrypt from 'bcryptjs';
import { MockCollection, MongoDocument } from '../mockDb';
import { IUser } from '../../types';

// Strip _id/timestamps — these are added by MockCollection
type UserSeed = Omit<MongoDocument<IUser>, 'createdAt' | 'updatedAt'>;

const seedUsers: UserSeed[] = [
  {
    _id: 'seed-admin-001',
    name: 'Admin User',
    email: 'admin@example.com',
    // bcryptjs hash of "Admin@1234"
    password: '$2b$10$6JUxUbeaFrEkpwHpqQnATOpVyGc5g7wf4L4imDfcabhW0SFKWD//i',
    role: 'admin',
    phone: '+1-555-000-0001',
    isActive: true,
  },
  {
    _id: 'seed-user-001',
    name: 'John Doe',
    email: 'john@example.com',
    // bcryptjs hash of "User@1234"
    password: '$2b$10$1.HcdDN0rEWdq4B3l4jQCO39sE/to8ZJYzdWYO5C43oytufvUDzEK',
    role: 'user',
    phone: '+1-555-000-0002',
    isActive: true,
  },
];

export const UserCollection = new MockCollection<IUser>('users', seedUsers);
