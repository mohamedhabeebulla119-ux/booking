import { z } from "zod";

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phoneNumber: z.string().optional(),
  country: z.string().optional(),
  avatarUrl: z.string().url().optional(),
});
