"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export function CancelBookingButton({ bookingId, bookingNumber }: { bookingId: string; bookingNumber: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = async () => {
    if (!window.confirm(`Cancel booking ${bookingNumber}? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/bookings/${bookingId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled by guest from My Bookings" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Could not cancel booking");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleCancel}
        disabled={busy}
        className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
      >
        {busy ? "Cancelling…" : "Cancel"}
      </button>
      {error && <span className="text-[11px] text-red-600 mt-1 max-w-[200px] text-right">{error}</span>}
    </span>
  );
}
