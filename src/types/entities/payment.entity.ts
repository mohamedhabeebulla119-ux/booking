import { PaymentStatus } from '../enums';

export interface PaymentEntity {
  id: string;
  bookingId: string;
  transactionId?: string | null;
  gateway: string; // 'payhere' | 'stripe' | etc.
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string | null;
  gatewayPayload?: Record<string, unknown> | null;
  paidAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
