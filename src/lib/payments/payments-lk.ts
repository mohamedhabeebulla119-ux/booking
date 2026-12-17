import { createHmac, timingSafeEqual } from "node:crypto";

export const gateway = "payments.lk";
export function configuration() {
  const key = process.env.PAYMENTS_LK_SECRET_KEY || "";
  const mode = process.env.PAYMENTS_LK_MODE || "test";
  const site = process.env.NEXT_PUBLIC_APP_URL || "";
  if (!["test", "live"].includes(mode) || !key.startsWith("sk_" + mode + "_") ||
      !process.env.PAYMENTS_LK_WEBHOOK_SECRET || !/^https:\/\//.test(site)) return null;
  if (!URL.canParse(site)) return null;
  return { key, mode, origin: new URL(site).origin };
}

export function authentic(raw: string, header: string, secret: string) {
  if (!secret) return false;
  const parts = header.split(",").map(s => s.trim());
  const timestamp = parts.find(s => /^t=\d{1,12}$/.test(s))?.slice(2);
  if (!timestamp || Math.abs(Date.now()/1000 - Number(timestamp)) > 300) return false;
  const mac = createHmac("sha256", secret).update(timestamp + "." + raw).digest();
  return parts.some(s => /^v1=[a-f0-9]{64}$/.test(s) && timingSafeEqual(mac, Buffer.from(s.slice(3), "hex")));
}

export type Checkout = {
  id: string; status: string; url: string; mode: string; expiresAt: string;
  payment: { id: string; checkoutId: string; amountCents: number; currency: string;
    reference: string; status: string; mode: string; refundedCents: number };
};

export function matches(c: Checkout, reference: string, amount: number, currency: string, mode: string) {
  return /^chk_[A-Za-z0-9_-]+$/.test(c.id) && c.mode === mode && c.payment?.mode === mode &&
    c.payment.checkoutId === c.id && c.payment.reference === reference &&
    c.payment.amountCents === Math.round(amount * 100) && amount > 0 && c.payment.currency === currency;
}

export async function checkout(id: string, order?: { reference: string; amount: number; currency: string }) {
  const config = configuration();
  if (!config) throw Error("Payments.lk not configured");
  if (!order && !/^chk_[A-Za-z0-9_-]+$/.test(id)) throw Error("Invalid checkout");
  const back = config.origin + "/booking/payment/result?booking=" + encodeURIComponent(id);
  const response = await fetch("https://api.payments.lk/v1/checkouts" + (order ? "" : "/" + id), {
    method: order ? "POST" : "GET", cache: "no-store", redirect: "error",
    headers: { Authorization: "Bearer " + config.key, "Content-Type": "application/json",
      ...(order ? { "Idempotency-Key": "hotel-" + id } : {}) },
    body: order ? JSON.stringify({
      amountCents: Math.round(order.amount * 100), currency: order.currency,
      description: "HotellBos reservation " + order.reference, reference: order.reference,
      successUrl: back, cancelUrl: back + "&cancelled=1",
    }) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw Error("Payments.lk HTTP " + response.status);
  const c: Checkout = await response.json();
  if (!order && c.id !== id) throw Error("Mismatched checkout");
  return c;
}

export function hostedUrl(c: Checkout) {
  const url = new URL(c.url);
  if (url.origin !== "https://payments.lk" || url.username || url.password || !url.pathname.startsWith("/checkout/")) {
    throw Error("Unexpected payment URL");
  }
  return url.href;
}
