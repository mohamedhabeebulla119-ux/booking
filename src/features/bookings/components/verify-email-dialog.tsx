"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mail, X } from "lucide-react";
import { useAuth } from "@/features/auth/context/auth-context";

/**
 * Confirms the guest owns the email they typed at checkout: we email a
 * 6-digit code and only continue once it is entered. Verifying also signs
 * the guest in, so the booking is attached to the right email.
 */
export function VerifyEmailDialog({
  email,
  onVerified,
  onClose,
}: {
  email: string;
  onVerified: () => void;
  onClose: () => void;
}) {
  const { sendGmailOtp, verifyGmailOtp } = useAuth();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"sending" | "sent" | "verifying">("sending");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const sentOnce = useRef(false);

  const send = async () => {
    setError("");
    setStatus("sending");
    const res = await sendGmailOtp(email);
    setStatus("sent");
    if (!res.success) {
      setError(res.error || "We could not send the code. Please check the email address.");
      return;
    }
    setCooldown(60);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  useEffect(() => {
    if (sentOnce.current) return;
    sentOnce.current = true;
    send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Please enter the 6-digit code from the email.");
      return;
    }
    setError("");
    setStatus("verifying");
    const res = await verifyGmailOtp(email, code);
    if (res.success) {
      onVerified();
    } else {
      setStatus("sent");
      setError(res.error || "That code is not correct. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="verify-title">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-7 space-y-5 border border-neutral-200">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </span>
            <div>
              <h2 id="verify-title" className="text-lg font-bold text-neutral-900">Confirm your email</h2>
              <p className="text-xs text-neutral-600">So your booking confirmation reaches you.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-neutral-700">
          {status === "sending" ? "Sending a code to " : "We sent a 6-digit code to "}
          <strong className="text-neutral-900 break-all">{email}</strong>
        </p>

        <form onSubmit={verify} className="space-y-3">
          <label htmlFor="booking-code" className="block text-xs font-bold text-neutral-700">
            Code from the email
          </label>
          <input
            id="booking-code"
            ref={inputRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full text-center tracking-[0.5em] text-2xl font-bold py-3 rounded-xl border border-neutral-300 focus:border-brand-600 focus:outline-none"
            placeholder="••••••"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={status !== "sent" || code.length !== 6}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm transition-colors"
          >
            {status === "verifying" ? "Checking…" : "Confirm and continue"}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-neutral-600">
          <button type="button" onClick={onClose} className="hover:text-neutral-900 underline">
            Wrong email? Change it
          </button>
          <button
            type="button"
            onClick={send}
            disabled={cooldown > 0 || status === "sending"}
            className="text-brand-700 font-semibold disabled:text-neutral-400"
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </button>
        </div>
        <p className="text-[11px] text-neutral-500">Can&apos;t find it? Check your spam folder.</p>
      </div>
    </div>
  );
}
