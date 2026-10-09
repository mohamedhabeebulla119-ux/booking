import { IPaymentProvider, PaymentIntentResult } from "./payment.interface";

/**
 * Stripe (International Payment Gateway Adapter)
 */
export class StripePaymentProvider implements IPaymentProvider {
  public name = "stripe";

  async createPaymentIntent(
    bookingId: string,
    amount: number,
    currency: string,
    customerEmail: string
  ): Promise<PaymentIntentResult> {
    return {
      paymentId: `pi_mock_${bookingId}`,
      clientSecret: `pi_mock_${bookingId}_secret`,
    };
  }

  async verifyWebhook(
    rawPayload: Record<string, unknown>,
    signature: string
  ): Promise<{ success: boolean; transactionId: string; status: string }> {
    return {
      success: true,
      transactionId: (rawPayload.id as string) || "ch_mock_trans_id",
      status: "COMPLETED",
    };
  }

  async refundPayment(transactionId: string, amount: number): Promise<boolean> {
    return true;
  }
}
