"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ResetPasswordPage() {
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
      const params = new URLSearchParams(window.location.hash.slice(1));
      const token = params.get("access_token");
      if (!token || params.get("type") !== "recovery") return setMessage("Open a fresh password reset link from your email.");
      const password = String(form.get("password"));
      if (password !== form.get("confirm")) return setMessage("Passwords do not match.");
      const response = await fetch(base + "/auth/v1/user", {
        method: "PUT", headers: { apikey, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) return setMessage("Password update failed. Check the password or request a fresh link.");
      window.history.replaceState(null, "", "/reset-password");
      window.location.replace("/login");
    } catch {
      setMessage("Could not reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-neutral-900">Set new password</h2>
        <p className="text-xs text-neutral-500 mt-1">Enter your new secure password</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="New Password" name="password" required minLength={8} type="password" placeholder="••••••••" />
        <Input label="Confirm New Password" name="confirm" required minLength={8} type="password" placeholder="••••••••" />
        {message && <p role="status" className="text-sm">{message}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          Update Password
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
