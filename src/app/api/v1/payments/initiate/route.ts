import { NextRequest } from "next/server";
import { initiatePaymentSchema } from "@/validations/payment.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = initiatePaymentSchema.parse(body);

    // PaymentService delegating to PayHereProvider or StripeProvider
    return sendSuccess(
      {
        bookingId: validatedData.bookingId,
        gateway: validatedData.gateway,
        paymentUrl: "https://sandbox.payhere.lk/pay/checkout-mock",
      },
      "Payment session initiated"
    );
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
