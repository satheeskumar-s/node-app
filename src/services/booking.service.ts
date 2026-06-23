import { BookingCollection } from '../db/collections/booking.collection';
import { CreateBookingDTO, UpdateBookingDTO, IBooking, PaginatedResult, BookingStatus } from '../types';
import { createError } from '../middleware/error.middleware';
import { MongoDocument } from '../db/mockDb';

export class BookingService {
  async list(
    userId: string,
    isAdmin: boolean,
    page = 1,
    limit = 10,
    search?: string,
    status?: BookingStatus,
    sortBy = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ): Promise<PaginatedResult<MongoDocument<IBooking>>> {
    const filter: Record<string, unknown> = {};

    // Non-admins can only see their own bookings
    if (!isAdmin) filter['userId'] = userId;
    if (status) filter['status'] = status;
    if (search) filter['title'] = { $regex: search, $options: 'i' };

    const total = await BookingCollection.countDocuments(filter);
    const skip = (page - 1) * limit;

    const data = await BookingCollection.find(filter, {
      sort: { [sortBy]: sortOrder === 'asc' ? 1 : -1 } as Record<string, 1 | -1>,
      skip,
      limit,
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string, userId: string, isAdmin: boolean): Promise<MongoDocument<IBooking>> {
    const booking = await BookingCollection.findById(id);
    if (!booking) throw createError('Booking not found', 404);
    if (!isAdmin && booking.userId !== userId) throw createError('Forbidden', 403);
    return booking;
  }

  async create(userId: string, dto: CreateBookingDTO): Promise<MongoDocument<IBooking>> {
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    return BookingCollection.create({
      userId,
      title: dto.title,
      description: dto.description,
      startDate,
      endDate,
      status: 'pending' as BookingStatus,
      location: dto.location,
      price: dto.price,
      notes: dto.notes,
    });
  }

  async update(
    id: string,
    userId: string,
    isAdmin: boolean,
    dto: UpdateBookingDTO,
  ): Promise<MongoDocument<IBooking>> {
    const booking = await BookingCollection.findById(id);
    if (!booking) throw createError('Booking not found', 404);
    if (!isAdmin && booking.userId !== userId) throw createError('Forbidden', 403);
    if (booking.status === 'cancelled') throw createError('Cannot update a cancelled booking', 400);

    const updates: Partial<IBooking> = {
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
    };

    const updated = await BookingCollection.findByIdAndUpdate(id, { $set: updates }, { new: true });
    if (!updated) throw createError('Booking not found', 404);
    return updated;
  }

  async cancel(id: string, userId: string, isAdmin: boolean): Promise<MongoDocument<IBooking>> {
    return this.update(id, userId, isAdmin, { status: 'cancelled' });
  }

  async remove(id: string, userId: string, isAdmin: boolean): Promise<void> {
    const booking = await BookingCollection.findById(id);
    if (!booking) throw createError('Booking not found', 404);
    if (!isAdmin && booking.userId !== userId) throw createError('Forbidden', 403);
    await BookingCollection.findByIdAndDelete(id);
  }
}

export const bookingService = new BookingService();
