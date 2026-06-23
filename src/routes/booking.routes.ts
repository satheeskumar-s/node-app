import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createBookingSchema,
  updateBookingSchema,
  bookingIdSchema,
  listBookingsSchema,
} from '../validators/booking.validator';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/bookings
 * @desc    List bookings (admin sees all, user sees own)
 * @access  Private
 */
router.get('/', validate(listBookingsSchema), bookingController.list.bind(bookingController));

/**
 * @route   GET /api/v1/bookings/:id
 * @desc    Get a booking by ID
 * @access  Private (owner or admin)
 */
router.get('/:id', validate(bookingIdSchema), bookingController.getById.bind(bookingController));

/**
 * @route   POST /api/v1/bookings
 * @desc    Create a new booking
 * @access  Private
 */
router.post('/', validate(createBookingSchema), bookingController.create.bind(bookingController));

/**
 * @route   PUT /api/v1/bookings/:id
 * @desc    Update a booking
 * @access  Private (owner or admin)
 */
router.put('/:id', validate(updateBookingSchema), bookingController.update.bind(bookingController));

/**
 * @route   PATCH /api/v1/bookings/:id/cancel
 * @desc    Cancel a booking
 * @access  Private (owner or admin)
 */
router.patch('/:id/cancel', validate(bookingIdSchema), bookingController.cancel.bind(bookingController));

/**
 * @route   DELETE /api/v1/bookings/:id
 * @desc    Delete a booking
 * @access  Private (owner or admin)
 */
router.delete('/:id', validate(bookingIdSchema), bookingController.remove.bind(bookingController));

export default router;
