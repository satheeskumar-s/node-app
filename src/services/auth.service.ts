import { UserCollection } from '../db/collections/user.collection';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';
import { LoginDTO, RegisterDTO, AuthResponse, TokenPayload, AuthTokens } from '../types';
import { createError } from '../middleware/error.middleware';

export class AuthService {
  async register(dto: RegisterDTO): Promise<AuthResponse> {
    const existing = await UserCollection.findOne({ email: dto.email });
    if (existing) throw createError('Email already in use', 409);

    const hashed = await hashPassword(dto.password);

    const user = await UserCollection.create({
      name: dto.name,
      email: dto.email,
      password: hashed,
      role: 'user',
      phone: dto.phone,
      isActive: true,
    });

    const payload: TokenPayload = { userId: user._id, email: user.email, role: user.role };
    const tokens = generateTokens(payload);

    const { password: _pw, ...userPublic } = user;
    return { user: userPublic, tokens };
  }

  async login(dto: LoginDTO): Promise<AuthResponse> {
    const user = await UserCollection.findOne({ email: dto.email });
    if (!user) throw createError('Invalid email or password', 401);
    if (!user.isActive) throw createError('Account is deactivated', 403);

    const valid = await comparePassword(dto.password, user.password);
    if (!valid) throw createError('Invalid email or password', 401);

    const payload: TokenPayload = { userId: user._id, email: user.email, role: user.role };
    const tokens = generateTokens(payload);

    const { password: _pw, ...userPublic } = user;
    return { user: userPublic, tokens };
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    let payload: TokenPayload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw createError('Invalid or expired refresh token', 401);
    }

    const user = await UserCollection.findById(payload.userId);
    if (!user || !user.isActive) throw createError('User not found or inactive', 401);

    return generateTokens({ userId: user._id, email: user.email, role: user.role });
  }

  async getProfile(userId: string) {
    const user = await UserCollection.findById(userId);
    if (!user) throw createError('User not found', 404);
    const { password: _pw, ...userPublic } = user;
    return userPublic;
  }
}

export const authService = new AuthService();
