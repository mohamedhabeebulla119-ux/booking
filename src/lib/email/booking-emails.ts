import { db } from "@/lib/db/client";
import { getHotelSettings } from "@/config/hotel-settings";
import { mailer } from "./mailer";

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function day(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function layout(title: string, body: string) {
  const h = getHotelSettings();
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
        <tr><td style="background:#D6336C;padding:20px 24px;color:#ffffff;">
          <div style="font-size:20px;font-weight:bold;letter-spacing:2px;">${esc(h.hotelName)}</div>
          <div style="font-size:12px;opacity:.85;margin-top:2px;">${esc(h.address)}</div>
        </td></tr>
        <tr><td style="padding:24px;font-size:14px;line-height:1.6;">${body}</td></tr>
        <tr><td style="padding:16px 24px;background:#f8fafc;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;">
          ${esc(h.hotelName)} · ${esc(h.contactPhone)} · <a href="mailto:${esc(h.contactEmail)}" style="color:#D6336C;">${esc(h.contactEmail)}</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

const bookingInclude = {
  user: true,
  room: { include: { roomType: true } },
  payments: { orderBy: { createdAt: "desc" as const } },
};

/** Emails the guest an invoice / booking confirmation. Never throws. */
export async function sendBookingInvoiceEmail(bookingId: string): Promise<boolean> {
  try {
    const b = await db.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
    if (!b) return false;
    const h = getHotelSettings();
    const payment = b.payments[0];
    const paid = payment?.status === "COMPLETED";
    const cur = b.currency || "USD";
    const rate = b.totalNights ? Number(b.subTotal) / b.totalNights : Number(b.subTotal);
    const voucherUrl = `${appUrl()}/booking/confirmation?id=${b.id}`;

    const row = (label: string, value: string, bold = false) =>
      `<tr><td style="padding:6px 0;color:#475569;">${label}</td><td style="padding:6px 0;text-align:right;${bold ? "font-weight:bold;color:#0f172a;" : ""}">${value}</td></tr>`;

    const body = `
      <h2 style="margin:0 0 4px;font-size:20px;color:#0f172a;">Booking ${b.status === "CONFIRMED" ? "confirmed" : "received"} — Invoice</h2>
      <p style="margin:0 0 16px;color:#64748b;">Invoice / booking no. <strong style="color:#0f172a;">${esc(b.bookingNumber)}</strong> · Issued ${esc(b.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Colombo" }))}</p>
      <p>Dear ${esc(b.user.firstName)} ${esc(b.user.lastName)},</p>
      <p>Thank you for booking with ${esc(h.hotelName)}. ${
        b.status === "CONFIRMED"
          ? "Your reservation is confirmed."
          : "We have received your reservation and our front desk will confirm it shortly."
      }</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;">
        ${row("Room", `${esc(b.room.roomType.name)} (Room ${esc(b.room.roomNumber)})`)}
        ${row("Check-in", `${esc(day(b.checkInDate))} from ${esc(h.checkInTime)}`)}
        ${row("Check-out", `${esc(day(b.checkOutDate))} until ${esc(h.checkOutTime)}`)}
        ${row("Guests", `${b.adults} adult${b.adults === 1 ? "" : "s"}${b.children ? `, ${b.children} child${b.children === 1 ? "" : "ren"}` : ""}`)}
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">
        ${row(`${money(rate, cur)} × ${b.totalNights} night${b.totalNights === 1 ? "" : "s"}`, money(Number(b.subTotal), cur))}
        ${Number(b.serviceCharge) > 0 ? row("Service charge", money(Number(b.serviceCharge), cur)) : ""}
        ${Number(b.taxAmount) > 0 ? row("Taxes", money(Number(b.taxAmount), cur)) : ""}
        <tr><td colspan="2" style="border-top:1px solid #e2e8f0;"></td></tr>
        ${row(paid ? "Total paid" : "Total due at check-in", money(Number(b.totalAmount), cur), true)}
        ${row("Payment", esc(payment?.paymentMethod || "Pay at hotel"))}
      </table>

      <p style="margin:20px 0;">
        <a href="${esc(voucherUrl)}" style="display:inline-block;background:#D6336C;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:bold;">View or cancel your booking</a>
      </p>
      <p style="color:#64748b;font-size:13px;">${esc(h.cancellationPolicy)} Use the button above to view or print your booking, or to cancel it within the cancellation period.</p>
    `;

    return mailer.sendEmail({
      to: b.user.email,
      subject: `Your booking ${b.bookingNumber} at ${h.hotelName} — invoice`,
      html: layout(`Invoice ${b.bookingNumber}`, body),
    });
  } catch (err) {
    console.error("[MAIL] Booking invoice email failed:", err);
    return false;
  }
}

/** Emails the guest when the booking status changes (confirmed / cancelled). Never throws. */
export async function sendBookingStatusEmail(bookingId: string): Promise<boolean> {
  try {
    const b = await db.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
    if (!b) return false;
    const h = getHotelSettings();

    if (b.status === "CONFIRMED") return sendBookingInvoiceEmail(bookingId);
    if (b.status !== "CANCELLED") return false;

    const body = `
      <h2 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Booking cancelled</h2>
      <p>Dear ${esc(b.user.firstName)} ${esc(b.user.lastName)},</p>
      <p>Your booking <strong>${esc(b.bookingNumber)}</strong> (${esc(b.room.roomType.name)}, ${esc(day(b.checkInDate))} – ${esc(day(b.checkOutDate))}) has been cancelled.</p>
      ${b.cancellationReason ? `<p style="color:#64748b;">Reason: ${esc(b.cancellationReason)}</p>` : ""}
      <p>If this was a mistake or you have questions, please reply to this email or call us on ${esc(h.contactPhone)}.</p>
    `;
    return mailer.sendEmail({
      to: b.user.email,
      subject: `Booking ${b.bookingNumber} cancelled — ${h.hotelName}`,
      html: layout(`Booking ${b.bookingNumber} cancelled`, body),
    });
  } catch (err) {
    console.error("[MAIL] Booking status email failed:", err);
    return false;
  }
}

export async function sendLoginCodeEmail(email: string, code: string): Promise<boolean> {
  const h = getHotelSettings();
  const body = `
    <h2 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Your sign-in code</h2>
    <p>Use this code to sign in to ${esc(h.hotelName)} and manage your bookings:</p>
    <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#D6336C;margin:20px 0;">${esc(code)}</p>
    <p style="color:#64748b;font-size:13px;">The code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
  `;
  return mailer.sendEmail({
    to: email,
    subject: `${code} is your ${h.hotelName} sign-in code`,
    html: layout("Your sign-in code", body),
    text: `Your ${h.hotelName} sign-in code is ${code}. It expires in 10 minutes.`,
  });
}
