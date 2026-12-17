import { authentic, configuration, gateway } from "@/lib/payments/payments-lk";
import { reconcile } from "@/lib/payments/settle";
import { db } from "@/lib/db/client";

export async function POST(req: Request) {
  if (!req.headers.has("Payments-Signature")) return new Response(null, { status: 401 });
  const config = configuration();
  if (!config) return new Response(null, { status: 503 });
  const raw = await req.text();
  if (!authentic(raw, req.headers.get("Payments-Signature") || "", process.env.PAYMENTS_LK_WEBHOOK_SECRET!)) {
    return new Response(null, { status: 401 });
  }
  try {
    const event = JSON.parse(raw);
    if (event.mode !== config.mode) return new Response(null, { status: 400 });
    let id = event.data?.checkoutId;
    if (event.type === "checkout.expired") id = event.data?.id;
    else if (event.type === "refund.succeeded" && event.data?.paymentId) {
      const row = await db.payment.findFirst({ where: { gateway,
        gatewayPayload: { path: ["paymentId"], equals: event.data.paymentId } } });
      id = (row?.gatewayPayload as { checkoutId?: string } | null)?.checkoutId;
    } else if (!["payment.succeeded","payment.failed"].includes(event.type)) return new Response(null, { status: 204 });
    if (typeof id === "string") await reconcile(id);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
