import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ResetPasswordPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-neutral-900">Set new password</h2>
        <p className="text-xs text-neutral-500 mt-1">Enter your new secure password</p>
      </div>
      <form className="space-y-4">
        <Input label="New Password" type="password" placeholder="••••••••" />
        <Input label="Confirm New Password" type="password" placeholder="••••••••" />
        <Button type="button" className="w-full">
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
