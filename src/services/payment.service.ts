import { IPaymentRepository } from "@/repositories/contracts/payment.repository.interface";
import { IPaymentProvider } from "@/lib/payments/payment.interface";
import { InitiatePaymentDto } from "@/types/dtos/payment.dto";

export class PaymentService {
  constructor(
    private paymentRepository?: IPaymentRepository,
    private paymentProviders: Map<string, IPaymentProvider> = new Map()
  ) {}

  async initiatePayment(userId: string, data: InitiatePaymentDto) {
    throw new Error("Method not implemented.");
  }

  async handleWebhook(gateway: string, payload: Record<string, unknown>, signature: string) {
    throw new Error("Method not implemented.");
  }
}
