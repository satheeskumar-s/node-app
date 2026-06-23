/**
 * Unit tests for UserService
 */
import { userService } from '@/services/user.service';
import { seedUser, seedAdmin } from '../../fixtures';

describe('UserService', () => {
  describe('list', () => {
    it('should return paginated users', async () => {
      await seedUser({ name: 'User One', email: 'one@test.com' });
      await seedUser({ name: 'User Two', email: 'two@test.com' });
      await seedUser({ name: 'User Three', email: 'three@test.com' });

      const result = await userService.list(1, 2);

      expect(result.data).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(2);
      expect(result.totalPages).toBe(2);
    });

    it('should search users by name', async () => {
      await seedUser({ name: 'Alice Smith', email: 'alice@test.com' });
      await seedUser({ name: 'Bob Johnson', email: 'bob@test.com' });

      const result = await userService.list(1, 10, 'Alice');

      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toContain('Alice');
    });

    it('should sort users', async () => {
      await seedUser({ name: 'Charlie', email: 'charlie@test.com' });
      await seedUser({ name: 'Alice', email: 'alice@test.com' });

      const result = await userService.list(1, 10, '', 'name', 'asc');

      expect(result.data[0].name).toBe('Alice');
      expect(result.data[1].name).toBe('Charlie');
    });
  });

  describe('getById', () => {
    it('should return user without password', async () => {
      const user = await seedUser({ email: 'getbyid@test.com' });

      const result = await userService.getById(user._id);

      expect(result).toMatchObject({
        _id: user._id,
        email: 'getbyid@test.com',
      });
      expect(result).not.toHaveProperty('password');
    });

    it('should throw error for non-existent user', async () => {
      await expect(userService.getById('nonexistent')).rejects.toThrow('User not found');
    });
  });

  describe('create', () => {
    it('should create new user', async () => {
      const result = await userService.create({
        name: 'New User',
        email: 'newuser@test.com',
        password: 'NewPass@123',
        role: 'user',
      });

      expect(result).toMatchObject({
        name: 'New User',
        email: 'newuser@test.com',
        role: 'user',
      });
    });

    it('should reject duplicate email', async () => {
      await seedUser({ email: 'duplicate@test.com' });

      await expect(
        userService.create({
          name: 'Duplicate',
          email: 'duplicate@test.com',
          password: 'Pass@123',
          role: 'user',
        }),
      ).rejects.toThrow('Email already in use');
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const user = await seedUser();

      const result = await userService.update(user._id, {
        name: 'Updated Name',
      });

      expect(result.name).toBe('Updated Name');
    });

    it('should throw error for non-existent user', async () => {
      await expect(
        userService.update('nonexistent', { name: 'Test' }),
      ).rejects.toThrow('User not found');
    });
  });

  describe('remove', () => {
    it('should delete user', async () => {
      const user = await seedUser();

      await userService.remove(user._id);

      await expect(userService.getById(user._id)).rejects.toThrow('User not found');
    });

    it('should throw error for non-existent user', async () => {
      await expect(userService.remove('nonexistent')).rejects.toThrow('User not found');
    });
  });
});
