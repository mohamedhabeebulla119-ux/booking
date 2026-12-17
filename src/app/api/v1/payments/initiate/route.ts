import { db } from "@/lib/db/client";
import { getCurrentUserSession } from "@/lib/auth/session";
import { gateway } from "@/lib/payments/payments-lk";
import { reconcile } from "@/lib/payments/settle";

// Resume or verify the existing checkout, never create a second charge.
export async function POST(req: Request) {
  const session = await getCurrentUserSession();
  if (!session) return Response.json({}, { status: 401 });
  const { bookingId } = await req.json().catch(() => ({}));
  if (typeof bookingId !== "string") return Response.json({}, { status: 400 });
  const p = await db.payment.findFirst({ where: { bookingId, gateway, booking: { userId: session.userId } } });
  if (!p) return Response.json({}, { status: 404 });
  const id = (p.gatewayPayload as { checkoutId?: string } | null)?.checkoutId;
  if (!id) return Response.json({ state: p.status === "FAILED" ? "failed" : "pending" });
  try { return Response.json(await reconcile(id)); }
  catch { return Response.json({ state: "review" }, { status: 503 }); }
}
