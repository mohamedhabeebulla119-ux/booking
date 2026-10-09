import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Sign in to your account</h2>
        <p className="text-xs text-slate-500 mt-1">Access your customer or administrator dashboard</p>
      </div>
      <form className="space-y-4">
        <Input label="Email address" type="email" placeholder="you@example.com" />
        <Input label="Password" type="password" placeholder="••••••••" />
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-1.5 text-slate-600">
            <input type="checkbox" className="rounded" /> Remember me
          </label>
          <Link href="/forgot-password" className="text-sky-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="button" className="w-full">
          Sign In
        </Button>
      </form>
      <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-sky-600 font-semibold hover:underline">
          Create account
        </Link>
      </div>
    </div>
  );
}
