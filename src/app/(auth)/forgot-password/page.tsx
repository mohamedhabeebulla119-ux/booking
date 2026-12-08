import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-neutral-900">Forgot password</h2>
        <p className="text-xs text-neutral-500 mt-1">We will send a reset link to your email</p>
      </div>
      <form className="space-y-4">
        <Input label="Email address" type="email" placeholder="you@example.com" />
        <Button type="button" className="w-full">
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
