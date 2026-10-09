import { z } from "zod";
import { BookingStatus } from "../types/enums";

export const createBookingSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  adults: z.coerce.number().int().min(1, "At least 1 adult is required"),
  children: z.coerce.number().int().min(0).default(0),
  currency: z.string().default("LKR"),
  specialRequests: z.string().max(500).optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().min(5, "Please provide a valid cancellation reason"),
});

export const bookingFilterSchema = z.object({
  status: z.nativeEnum(BookingStatus).optional(),
  userId: z.string().uuid().optional(),
  roomId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
});
