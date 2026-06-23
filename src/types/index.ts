// ─── Common ───────────────────────────────────────────────────────────────────

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'user';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserPublic = Omit<IUser, 'password'>;

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
  avatar?: string;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  isActive?: boolean;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserPublic;
  tokens: AuthTokens;
}

// ─── Booking ──────────────────────────────────────────────────────────────────

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface IBooking {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: BookingStatus;
  location?: string;
  price?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingDTO {
  title: string;
  description?: string;
  startDate: string | Date;
  endDate: string | Date;
  location?: string;
  price?: number;
  notes?: string;
}

export interface UpdateBookingDTO {
  title?: string;
  description?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  status?: BookingStatus;
  location?: string;
  price?: number;
  notes?: string;
}

// ─── Express augmentation ─────────────────────────────────────────────────────

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}
