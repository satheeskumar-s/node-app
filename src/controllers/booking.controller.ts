import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';
import { sendSuccess, sendCreated, sendPaginated, sendError } from '../utils/response';
import { BookingStatus } from '../types';

export class BookingController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      const page = parseInt(String(req.query.page ?? '1'), 10);
      const limit = parseInt(String(req.query.limit ?? '10'), 10);
      const { search, sortBy, sortOrder, status } = req.query as Record<string, string | undefined>;

      const result = await bookingService.list(
        req.user.userId,
        req.user.role === 'admin',
        page,
        limit,
        search,
        status as BookingStatus | undefined,
        sortBy,
        sortOrder as 'asc' | 'desc' | undefined,
      );
      sendPaginated(res, result.data, result.total, result.page, result.limit, 'Bookings fetched');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      const booking = await bookingService.getById(String(req.params.id), req.user.userId, req.user.role === 'admin');
      sendSuccess(res, booking, 'Booking fetched');
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      const booking = await bookingService.create(req.user.userId, req.body);
      sendCreated(res, booking, 'Booking created');
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      const booking = await bookingService.update(String(req.params.id), req.user.userId, req.user.role === 'admin', req.body);
      sendSuccess(res, booking, 'Booking updated');
    } catch (err) {
      next(err);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      const booking = await bookingService.cancel(String(req.params.id), req.user.userId, req.user.role === 'admin');
      sendSuccess(res, booking, 'Booking cancelled');
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) { sendError(res, 'Unauthorized', 401); return; }
      await bookingService.remove(String(req.params.id), req.user.userId, req.user.role === 'admin');
      sendSuccess(res, null, 'Booking deleted');
    } catch (err) {
      next(err);
    }
  }
}

export const bookingController = new BookingController();
