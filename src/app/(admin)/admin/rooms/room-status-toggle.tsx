"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

interface Props {
  roomId: string;
  currentStatus: string;
}

export const RoomStatusToggle: React.FC<Props> = ({ roomId, currentStatus }) => {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const toggleStatus = async () => {
    const nextStatus = status === "AVAILABLE" ? "MAINTENANCE" : "AVAILABLE";
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/rooms/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, status: nextStatus }),
      });
      if (res.ok) {
        setStatus(nextStatus);
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setLoading(false);
    }
  };

  const isAvailable = status === "AVAILABLE";

  return (
    <button
      type="button"
      onClick={toggleStatus}
      disabled={loading}
      className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold transition active:scale-95 border ${
        isAvailable
          ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
          : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
      }`}
      title="Click to toggle status"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isAvailable ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
      )}
      <span>{status}</span>
    </button>
  );
};
