import React from "react";
import Link from "next/link";
import { AdminSidebar } from "@/components/layouts/admin-sidebar";
import {
  Bell,
  Globe,
  Check,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Dark Slate Navigation Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-neutral-200/80 px-6 sm:px-8 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Database • PostgreSQL Connected</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-600 hover:text-brand-600 px-3.5 py-1.5 rounded-xl border border-neutral-200 hover:border-brand-600/40 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>hotellbos.com ↗</span>
            </Link>

            {/* Notification Bell */}
            <button
              type="button"
              className="p-2 text-neutral-500 hover:text-neutral-800 rounded-xl hover:bg-neutral-100 transition relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-brand-600 absolute top-1.5 right-1.5" />
            </button>

            {/* Admin Avatar */}
            <div className="flex items-center space-x-2.5 pl-2 border-l border-neutral-200">
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                AD
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-bold text-neutral-900 leading-tight">Admin</span>
                <span className="text-[10px] text-neutral-500">Super Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
