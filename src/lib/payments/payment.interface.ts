import { PaymentEntity } from "@/types/entities/payment.entity";

export interface PaymentIntentResult {
  paymentId: string;
  checkoutUrl?: string;
  clientSecret?: string;
  params?: Record<string, string | number>;
}

export interface IPaymentProvider {
  name: string;
  createPaymentIntent(bookingId: string, amount: number, currency: string, customerEmail: string): Promise<PaymentIntentResult>;
  verifyWebhook(rawPayload: Record<string, unknown>, signature: string): Promise<{ success: boolean; transactionId: string; status: string }>;
  refundPayment(transactionId: string, amount: number): Promise<boolean>;
}
