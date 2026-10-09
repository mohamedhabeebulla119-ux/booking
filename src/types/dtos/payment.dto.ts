export interface InitiatePaymentDto {
  bookingId: string;
  gateway: 'payhere' | 'stripe';
  currency: string;
}

export interface PaymentWebhookDto {
  gateway: string;
  transactionId: string;
  bookingId: string;
  status: string;
  rawPayload: Record<string, unknown>;
}
