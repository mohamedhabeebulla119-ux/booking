import { IPaymentProvider, PaymentIntentResult } from "./payment.interface";

/**
 * PayHere (Sri Lanka Payment Gateway Adapter)
 */
export class PayHerePaymentProvider implements IPaymentProvider {
  public name = "payhere";

  async createPaymentIntent(
    bookingId: string,
    amount: number,
    currency: string,
    customerEmail: string
  ): Promise<PaymentIntentResult> {
    // PayHere hash generation and checkout form parameters stub
    return {
      paymentId: `payhere_${bookingId}`,
      params: {
        merchant_id: process.env.PAYHERE_MERCHANT_ID || "",
        order_id: bookingId,
        amount,
        currency,
      },
    };
  }

  async verifyWebhook(
    rawPayload: Record<string, unknown>,
    signature: string
  ): Promise<{ success: boolean; transactionId: string; status: string }> {
    return {
      success: true,
      transactionId: (rawPayload.payment_id as string) || "mock_trans_id",
      status: "COMPLETED",
    };
  }

  async refundPayment(transactionId: string, amount: number): Promise<boolean> {
    return true;
  }
}
