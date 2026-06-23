/**
 * Unit tests for AuthService
 */
import { authService } from '@/services/auth.service';
import { UserCollection } from '@/db/collections/user.collection';
import { seedUser } from '../../fixtures';
import { comparePassword, hashPassword } from '@/utils/hash';
import { generateTokens } from '@/utils/jwt';

describe('AuthService', () => {
  describe('register', () => {
    it('should register a new user and return tokens', async () => {
      const result = await authService.register({
        name: 'Alice',
        email: 'alice@test.com',
        password: 'SecurePass@123',
        phone: '+1-555-1111',
      });

      expect(result.user).toMatchObject({
        name: 'Alice',
        email: 'alice@test.com',
        role: 'user',
        isActive: true,
      });
      expect(result.user).not.toHaveProperty('password');
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('refreshToken');
    });

    it('should reject duplicate email', async () => {
      await seedUser({ email: 'duplicate@test.com' });

      await expect(
        authService.register({
          name: 'Bob',
          email: 'duplicate@test.com',
          password: 'Pass@123',
        }),
      ).rejects.toThrow('Email already in use');
    });

    it('should hash the password', async () => {
      const result = await authService.register({
        name: 'Charlie',
        email: 'charlie@test.com',
        password: 'MyPassword@456',
      });

      const user = await UserCollection.findById(result.user._id);
      expect(user?.password).not.toBe('MyPassword@456');
      expect(await comparePassword('MyPassword@456', user!.password)).toBe(true);
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const hashed = await hashPassword('Correct@Pass123');
      await UserCollection.create({
        name: 'Login Tester',
        email: 'test@login.com',
        password: hashed,
        role: 'user',
        isActive: true,
      });

      const result = await authService.login({
        email: 'test@login.com',
        password: 'Correct@Pass123',
      });

      expect(result.user.email).toBe('test@login.com');
      expect(result.tokens).toHaveProperty('accessToken');
    });

    it('should reject invalid email', async () => {
      await expect(
        authService.login({
          email: 'nonexistent@test.com',
          password: 'AnyPassword@123',
        }),
      ).rejects.toThrow('Invalid email or password');
    });

    it('should reject incorrect password', async () => {
      const hashed = await hashPassword('CorrectPass@123');

      await UserCollection.create({
        name: 'Test User',
        email: 'wrongpass@test.com',
        password: hashed,
        role: 'user',
        isActive: true,
      });

      await expect(
        authService.login({
          email: 'wrongpass@test.com',
          password: 'WrongPass@123',
        }),
      ).rejects.toThrow('Invalid email or password');
    });

    it('should reject inactive account', async () => {
      const hashed = await hashPassword('SomePass@123');

      await UserCollection.create({
        name: 'Inactive User',
        email: 'inactive@test.com',
        password: hashed,
        role: 'user',
        isActive: false,
      });

      await expect(
        authService.login({
          email: 'inactive@test.com',
          password: 'SomePass@123',
        }),
      ).rejects.toThrow('Account is deactivated');
    });
  });

  describe('refreshTokens', () => {
    it('should return new tokens with valid refresh token', async () => {
      const user = await seedUser();
      const tokens = generateTokens({ userId: user._id, email: user.email, role: user.role });

      const newTokens = await authService.refreshTokens(tokens.refreshToken);

      expect(newTokens).toHaveProperty('accessToken');
      expect(newTokens).toHaveProperty('refreshToken');
      expect(newTokens.accessToken).toBeTruthy();
      expect(newTokens.refreshToken).toBeTruthy();
    });

    it('should reject invalid refresh token', async () => {
      await expect(authService.refreshTokens('invalid.token.here')).rejects.toThrow();
    });
  });

  describe('getProfile', () => {
    it('should return user profile without password', async () => {
      const user = await seedUser();

      const profile = await authService.getProfile(user._id);

      expect(profile).toMatchObject({
        _id: user._id,
        email: user.email,
        name: user.name,
      });
      expect(profile).not.toHaveProperty('password');
    });

    it('should throw error for non-existent user', async () => {
      await expect(authService.getProfile('nonexistent-id')).rejects.toThrow();
    });
  });
});
