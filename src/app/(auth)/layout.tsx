import Link from "next/link";
import { Logo } from "@/components/common/logo";
import {
  Compass,
  Check,
} from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden">

      {/* Top Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4 relative z-10">
        <Logo />
      </div>

      {/* Auth Card Box */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0 relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-neutral-200/80 rounded-2xl">
          {children}
        </div>
      </div>

      {/* Bottom Footer Note */}
      <div className="mt-6 text-center text-xs text-neutral-500 relative z-10">
        <Link
          href="/rooms"
          className="inline-flex items-center gap-1.5 font-semibold text-neutral-600 hover:text-brand-600 transition-colors"
        >
          <Compass className="w-3.5 h-3.5 text-brand-600" />
          <span>Continue browsing as Guest</span>
        </Link>
      </div>
    </div>
  );
}

