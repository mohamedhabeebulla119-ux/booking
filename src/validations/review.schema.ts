import { z } from "zod";

export const createReviewSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID"),
  rating: z.coerce.number().int().min(1).max(5, "Rating must be between 1 and 5"),
  title: z.string().max(100).optional(),
  comment: z.string().min(10, "Comment must be at least 10 characters long").max(1000),
});

export const moderateReviewSchema = z.object({
  isApproved: z.boolean(),
});
