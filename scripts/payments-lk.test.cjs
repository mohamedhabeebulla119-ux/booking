// Run without credentials, a database or a network connection.
const assert = require("node:assert/strict");
const { createHmac } = require("node:crypto");
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");
const mocks = {};
function load(name) {
  const src = fs.readFileSync(path.join(__dirname, "../src", name + ".ts"), "utf8");
  const js = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  new Function("require", "exports", js)(id => mocks[id] ?? require(id), exports);
  return exports;
}
Object.assign(process.env, { PAYMENTS_LK_MODE: "test", PAYMENTS_LK_SECRET_KEY: "sk_test_fixture",
  PAYMENTS_LK_WEBHOOK_SECRET: "test-only", NEXT_PUBLIC_APP_URL: "https://hotel.example" });
const lib = load("lib/payments/payments-lk");
mocks["./payments-lk"] = mocks["@/lib/payments/payments-lk"] = lib;
let emails = 0;
const row = { id: "p", status: "PENDING", gatewayPayload: { checkoutId: "chk_test", paymentId: "pay_test" },
  currency: "USD", amount: { equals: n => n === 100 },
  booking: { id: "b", bookingNumber: "HB-123", currency: "USD", totalAmount: 100, status: "PENDING" } };
const db = {
  $transaction: fn => fn(db),
  booking: { updateMany: async ({data}) => { Object.assign(row.booking,data); return {count:1}; } },
  payment: { findFirst: async () => row,
    updateMany: async ({data}) => { Object.assign(row,data); return {count:1}; },
    update: async ({data}) => Object.assign(row,data) },
};
mocks["@/lib/db/client"] = { db };
mocks["@/lib/email/booking-emails"] = { sendBookingInvoiceEmail: async () => { emails++; return true; } };
const service = load("lib/payments/settle");
mocks["@/lib/payments/settle"] = service;
const hook = load("app/api/v1/payments/webhook/route");
const c = { id: "chk_test", mode: "test", status: "open", url: "https://payments.lk/checkout/chk_test",
  payment: { id: "pay_test", mode: "test", checkoutId: "chk_test", reference: "HB-123",
    amountCents: 10000, currency: "USD", status: "requires_payment_method", refundedCents: 0 } };
global.fetch = async (url, opts) => {
  assert.ok(url.startsWith("https://api.payments.lk/v1/checkouts"));
  if(opts.method === "POST") {
    assert.equal(opts.headers["Idempotency-Key"], "hotel-b");
    const body = JSON.parse(opts.body);
    assert.equal(body.amountCents, 10000);
    assert.equal(body.currency, "USD");
    assert.ok(!("card" in body));
  }
  return Response.json(c);
};
const sign = (raw, time = Math.floor(Date.now()/1000)) => "t="+time+",v1="+createHmac("sha256","test-only").update(time+"."+raw).digest("hex");
const event = JSON.stringify({type:"payment.succeeded", mode:"test", data:{checkoutId:c.id}});
const deliver = (header,body=event) => hook.POST(new Request("https://hotel.example/webhook",{ method:"POST", headers:{"Payments-Signature":header},body }));
(async () => {
  await lib.checkout("b", {reference:"HB-123", amount:100, currency:"USD"});
  assert.throws(() => lib.hostedUrl({...c,url:"https://example.com/checkout/x"}));
  assert.equal((await deliver(sign(event,1))).status,401);
  assert.equal((await deliver(sign(event),event+" ")).status,401);
  assert.equal((await service.reconcile(c.id)).state,"pending");
  assert.equal(emails,0);
  c.payment.status="succeeded";
  for(const [key,value] of Object.entries({currency:"LKR",amountCents:1,reference:"other",mode:"live",id:"pay_other"})) {
    const old=c.payment[key]; c.payment[key]=value;
    assert.equal((await deliver(sign(event))).status,503);
    assert.equal(row.status,"PENDING"); c.payment[key]=old;
  }
  assert.equal((await deliver(sign(event))).status,204);
  assert.equal(row.booking.status,"CONFIRMED"); assert.equal(row.status,"COMPLETED");
  await deliver(sign(event)); assert.equal(emails,1);
  c.payment.status="refunded"; c.payment.refundedCents=10000;
  await service.reconcile(c.id); assert.equal(row.status,"REFUNDED"); assert.equal(row.booking.status,"CANCELLED");
  row.booking.status=row.status="PENDING"; c.status="expired"; c.payment.status="canceled";
  await service.reconcile(c.id); assert.equal(row.status,"FAILED"); assert.equal(row.booking.status,"CANCELLED");
  assert.equal(emails,1);
  console.log("PASS checkout, signature, expiry, mismatch rejection, verified payment, replay, refund and room release");
})().catch(e=>{ console.error(e); process.exitCode=1; });
