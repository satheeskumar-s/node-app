import { UserCollection } from '../db/collections/user.collection';
import { hashPassword } from '../utils/hash';
import { CreateUserDTO, UpdateUserDTO, UserPublic, PaginatedResult } from '../types';
import { createError } from '../middleware/error.middleware';

export class UserService {
  async list(
    page = 1,
    limit = 10,
    search?: string,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ): Promise<PaginatedResult<UserPublic>> {
    const filter: Record<string, unknown> = {};
    if (search) {
      filter['name'] = { $regex: search, $options: 'i' };
    }

    const total = await UserCollection.countDocuments(filter);
    const skip = (page - 1) * limit;

    const docs = await UserCollection.find(filter, {
      sort: { [sortBy]: sortOrder === 'asc' ? 1 : -1 } as Record<string, 1 | -1>,
      skip,
      limit,
    });

    const data: UserPublic[] = docs.map(({ password: _pw, ...rest }: typeof docs[number]) => rest);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string): Promise<UserPublic> {
    const user = await UserCollection.findById(id);
    if (!user) throw createError('User not found', 404);
    const { password: _pw, ...userPublic } = user;
    return userPublic;
  }

  async create(dto: CreateUserDTO): Promise<UserPublic> {
    const existing = await UserCollection.findOne({ email: dto.email });
    if (existing) throw createError('Email already in use', 409);

    const hashed = await hashPassword(dto.password);
    const user = await UserCollection.create({
      ...dto,
      password: hashed,
      role: dto.role ?? 'user',
      isActive: true,
    });

    const { password: _pw, ...userPublic } = user;
    return userPublic;
  }

  async update(id: string, dto: UpdateUserDTO): Promise<UserPublic> {
    const existing = await UserCollection.findById(id);
    if (!existing) throw createError('User not found', 404);

    if (dto.email && dto.email !== existing.email) {
      const emailTaken = await UserCollection.findOne({ email: dto.email });
      if (emailTaken) throw createError('Email already in use', 409);
    }

    const updated = await UserCollection.findByIdAndUpdate(id, { $set: dto }, { new: true });
    if (!updated) throw createError('User not found', 404);

    const { password: _pw, ...userPublic } = updated;
    return userPublic;
  }

  async remove(id: string): Promise<void> {
    const deleted = await UserCollection.findByIdAndDelete(id);
    if (!deleted) throw createError('User not found', 404);
  }
}

export const userService = new UserService();
