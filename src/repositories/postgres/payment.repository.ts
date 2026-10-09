import { IPaymentRepository } from "../contracts/payment.repository.interface";
import { PaymentEntity } from "@/types/entities/payment.entity";
import { PaymentStatus } from "@/types/enums";

export class PostgresPaymentRepository implements IPaymentRepository {
  async findById(id: string): Promise<PaymentEntity | null> {
    return null;
  }

  async findByBookingId(bookingId: string): Promise<PaymentEntity[]> {
    return [];
  }

  async findByTransactionId(transactionId: string): Promise<PaymentEntity | null> {
    return null;
  }

  async create(data: Omit<PaymentEntity, "id" | "createdAt" | "updatedAt">): Promise<PaymentEntity> {
    throw new Error("Method not implemented.");
  }

  async updateStatus(
    id: string,
    status: PaymentStatus,
    transactionId?: string,
    rawPayload?: Record<string, unknown>
  ): Promise<PaymentEntity> {
    throw new Error("Method not implemented.");
  }
}
