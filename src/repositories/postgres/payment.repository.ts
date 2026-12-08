import { IPaymentRepository } from "../contracts/payment.repository.interface";
import { PaymentEntity } from "@/types/entities/payment.entity";
import { PaymentStatus } from "@/types/enums";
import { db } from "@/lib/db/client";

export class PostgresPaymentRepository implements IPaymentRepository {
  private mapPrismaPaymentToEntity(p: any): PaymentEntity {
    return {
      id: p.id,
      bookingId: p.bookingId,
      transactionId: p.transactionId,
      gateway: p.gateway,
      amount: Number(p.amount),
      currency: p.currency,
      status: p.status as PaymentStatus,
      paymentMethod: p.paymentMethod,
      gatewayPayload: p.gatewayPayload as Record<string, unknown> | undefined,
      paidAt: p.paidAt,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  async findById(id: string): Promise<PaymentEntity | null> {
    const payment = await db.payment.findUnique({
      where: { id },
    });
    if (!payment) return null;
    return this.mapPrismaPaymentToEntity(payment);
  }

  async findByBookingId(bookingId: string): Promise<PaymentEntity[]> {
    const payments = await db.payment.findMany({
      where: { bookingId },
      orderBy: { createdAt: "desc" },
    });
    return payments.map((p) => this.mapPrismaPaymentToEntity(p));
  }

  async findByTransactionId(transactionId: string): Promise<PaymentEntity | null> {
    const payment = await db.payment.findUnique({
      where: { transactionId },
    });
    if (!payment) return null;
    return this.mapPrismaPaymentToEntity(payment);
  }

  async create(data: Omit<PaymentEntity, "id" | "createdAt" | "updatedAt">): Promise<PaymentEntity> {
    const payment = await db.payment.create({
      data: {
        bookingId: data.bookingId,
        transactionId: data.transactionId,
        gateway: data.gateway,
        amount: data.amount,
        currency: data.currency,
        status: data.status,
        paymentMethod: data.paymentMethod,
        gatewayPayload: data.gatewayPayload as any,
        paidAt: data.paidAt,
      },
    });

    return this.mapPrismaPaymentToEntity(payment);
  }

  async updateStatus(
    id: string,
    status: PaymentStatus,
    transactionId?: string,
    rawPayload?: Record<string, unknown>
  ): Promise<PaymentEntity> {
    const payment = await db.payment.update({
      where: { id },
      data: {
        status,
        ...(transactionId && { transactionId }),
        ...(rawPayload && { gatewayPayload: rawPayload as any }),
        ...(status === PaymentStatus.COMPLETED && { paidAt: new Date() }),
      },
    });

    return this.mapPrismaPaymentToEntity(payment);
  }
}
