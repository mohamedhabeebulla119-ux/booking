import { db } from "@/lib/db/client";
import { sendBookingInvoiceEmail } from "@/lib/email/booking-emails";
import { checkout, configuration, gateway, hostedUrl, matches } from "./payments-lk";

export async function releaseHold(id: string, reason: string) {
  await db.$transaction(async tx => {
    const changed = await tx.booking.updateMany({
      where: { id, status: "PENDING", payments: { some: { gateway, status: "PENDING" } } },
      data: { status: "CANCELLED", cancellationReason: reason, cancelledAt: new Date() },
    });
    if (changed.count) await tx.payment.updateMany({
      where: { bookingId: id, gateway, status: "PENDING" }, data: { status: "FAILED" },
    });
  });
}

// Called from signed events and authenticated returns. Never trust browser status.
export async function reconcile(checkoutId: string) {
  const p = await db.payment.findFirst({
    where: { gateway, gatewayPayload: { path: ["checkoutId"], equals: checkoutId } },
    include: { booking: true },
  });
  if (!p) return { state: "unknown" };
  const c = await checkout(checkoutId);
  const b = p.booking;
  if (!matches(c, b.bookingNumber, Number(b.totalAmount), b.currency, configuration()!.mode) ||
      c.payment.id !== (p.gatewayPayload as { paymentId: string }).paymentId ||
      !p.amount.equals(b.totalAmount) || p.currency !== b.currency) throw Error("Payment mismatch");
  const status = c.payment.status;
  if (status === "refunded" && c.payment.refundedCents === c.payment.amountCents) {
    await db.$transaction(async tx => {
      await tx.booking.updateMany({ where: { id: b.id, status: { in: ["PENDING","CONFIRMED"] } },
        data: { status: "CANCELLED", cancelledAt: new Date(), cancellationReason: "Refunded by Payments.lk" } });
      await tx.payment.update({ where: { id: p.id }, data: { status: "REFUNDED" } });
    });
    return { state: "refunded" };
  }
  if (status === "partially_refunded") {
    await db.payment.update({ where: { id: p.id }, data: { paymentMethod: "Payments.lk (partial refund)", gatewayPayload: {
      checkoutId, paymentId: c.payment.id, refundedCents: c.payment.refundedCents,
    } } });
    return { state: "review" };
  }
  if (status === "succeeded" && !c.payment.refundedCents) {
    if (p.status === "COMPLETED") return { state: b.status === "CONFIRMED" ? "paid" : "review" };
    const confirmed = await db.$transaction(async tx => {
      const changed = await tx.booking.updateMany({ where: { id: b.id, status: "PENDING" }, data: { status: "CONFIRMED" } });
      if (!changed.count) return false;
      const paid = await tx.payment.updateMany({ where: { id: p.id, status: "PENDING" },
        data: { status: "COMPLETED", paidAt: new Date() } });
      if (!paid.count) throw Error("Payment already closed");
      return true;
    });
    if (confirmed && !await sendBookingInvoiceEmail(b.id)) console.error("Voucher email failed", b.id);
    if (!confirmed && (await db.booking.findUnique({ where: { id: b.id } }))?.status !== "CONFIRMED") {
      throw Error("Payment requires manual reconciliation");
    }
    return { state: "paid" };
  }
  if (["failed", "canceled"].includes(status) && c.status !== "open") {
    await releaseHold(b.id, "Online checkout closed without payment");
    return { state: "failed" };
  }
  return { state: "pending", url: c.status === "open" && status !== "processing" ? hostedUrl(c) : undefined };
}

export async function refreshExpiredHolds() {
  const stale = await db.payment.findMany({
    where: { gateway, status: "PENDING", createdAt: { lt: new Date(Date.now() - 31*60000) } },
    orderBy: { createdAt: "asc" }, take: 5,
  });
  await Promise.allSettled(stale.map(p => {
    const id = (p.gatewayPayload as { checkoutId?: string } | null)?.checkoutId;
    return id ? reconcile(id) : releaseHold(p.bookingId, "Checkout did not initialize");
  }));
}
