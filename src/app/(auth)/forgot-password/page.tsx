"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!base || !apikey) return setMessage("Password recovery is unavailable.");
    setBusy(true);
    try {
      const redirect = encodeURIComponent(window.location.origin + "/reset-password");
      const response = await fetch(base + "/auth/v1/recover?redirect_to=" + redirect, {
        method: "POST", headers: { apikey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(form.get("email")).trim() }),
      });
      setMessage(response.ok ? "If your email is registered with Supabase, check your inbox for a reset link." : "Could not request a link. Please try again later.");
    } catch {
      setMessage("Could not reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-neutral-900">Forgot password</h2>
        <p className="text-xs text-neutral-500 mt-1">We will send a reset link to your email</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email address" name="email" required type="email" placeholder="you@example.com" />
        {message && <p role="status" className="text-sm">{message}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          Send Reset Link
        </Button>
      </form>
      <div className="text-center text-xs text-neutral-500">
        <Link href="/login" className="text-brand-600 hover:underline">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
