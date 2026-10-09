import { PaymentEntity } from "@/types/entities/payment.entity";
import { PaymentStatus } from "@/types/enums";

export interface IPaymentRepository {
  findById(id: string): Promise<PaymentEntity | null>;
  findByBookingId(bookingId: string): Promise<PaymentEntity[]>;
  findByTransactionId(transactionId: string): Promise<PaymentEntity | null>;
  create(data: Omit<PaymentEntity, "id" | "createdAt" | "updatedAt">): Promise<PaymentEntity>;
  updateStatus(id: string, status: PaymentStatus, transactionId?: string, rawPayload?: Record<string, unknown>): Promise<PaymentEntity>;
}
