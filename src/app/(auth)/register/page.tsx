import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Create an account</h2>
        <p className="text-xs text-slate-500 mt-1">Book and manage your hotel stays in Sri Lanka</p>
      </div>
      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First Name" placeholder="Kamal" />
          <Input label="Last Name" placeholder="Perera" />
        </div>
        <Input label="Email address" type="email" placeholder="kamal@example.com" />
        <Input label="Password" type="password" placeholder="••••••••" />
        <Input label="Phone Number" placeholder="+94 77 123 4567" />
        <Button type="button" className="w-full">
          Register
        </Button>
      </form>
      <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
        Already have an account?{" "}
        <Link href="/login" className="text-sky-600 font-semibold hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
