"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function PaymentResult() {
  const params = useSearchParams();
  const id = params.get("booking");
  const router = useRouter();
  const [state, setState] = useState("checking");
  const [url, setUrl] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function verify(count: number) {
      try {
        const r = await fetch("/api/v1/payments/initiate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId: id }),
        });
        if (!r.ok) throw Error();
        const result = await r.json();
        if (stopped) return;
        if (result.state === "paid") {
          router.replace("/booking/confirmation?id=" + encodeURIComponent(id!));
          return;
        }
        setState(result.state);
        setUrl(result.url || "");
        if (result.state === "pending" && !result.url && count < 5) timer = setTimeout(() => verify(count + 1), 3000);
      } catch { if (!stopped) setState("review"); }
    }
    verify(0);
    return () => { stopped = true; clearTimeout(timer); };
  }, [id, attempt, router]);
  return <main className="mx-auto my-20 max-w-lg space-y-5 rounded-2xl border bg-white p-8 shadow-sm">
    <h1 className="text-2xl font-bold">Payment status</h1>
    <p role="status">{state === "checking" ? "Verifying your payment..." :
      state === "failed" ? "Payment did not complete. The room has been released." :
      state === "refunded" ? "Your payment was refunded." :
      url ? "Your reservation is on hold. Finish payment before the checkout expires." :
      "Payment has not been confirmed yet. If you were charged, please do not pay again. Check your bookings or contact the hotel."}</p>
    {url && <a className="block font-bold text-brand-600" href={url}>Resume payment</a>}
    {state === "failed" ? <Link className="block text-brand-600" href="/rooms">Choose a room again</Link> :
      <button className="block font-bold text-brand-600" onClick={() => setAttempt(a => a + 1)}>Check payment status</button>}
    <Link className="block underline" href="/bookings">My bookings</Link>
  </main>;
}
export default function ResultPage() {
  return <Suspense fallback={<p>Checking payment...</p>}><PaymentResult /></Suspense>;
}
