import { z } from "zod";

export const initiatePaymentSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID"),
  gateway: z.enum(["payhere", "stripe"]),
  currency: z.string().default("LKR"),
});

export const webhookPayloadSchema = z.object({
  merchant_id: z.string().optional(),
  order_id: z.string(),
  payment_id: z.string().optional(),
  payhere_amount: z.string().optional(),
  payhere_currency: z.string().optional(),
  status_code: z.string().optional(),
  md5sig: z.string().optional(),
});
