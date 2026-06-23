import { z } from 'zod';

const dateString = z.union([
  z.string().datetime(),
  z.string().refine((v) => !isNaN(Date.parse(v)), { message: 'Invalid date string' }),
]);

export const createBookingSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    description: z.string().max(1000).optional(),
    startDate: dateString,
    endDate: dateString,
    location: z.string().max(300).optional(),
    price: z.number().nonnegative().optional(),
    notes: z.string().max(500).optional(),
  }).refine(
    (d) => new Date(d.startDate) < new Date(d.endDate),
    { message: 'endDate must be after startDate', path: ['endDate'] },
  ),
});

export const updateBookingSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    description: z.string().max(1000).optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
    location: z.string().max(300).optional(),
    price: z.number().nonnegative().optional(),
    notes: z.string().max(500).optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export const bookingIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});

export const listBookingsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});
