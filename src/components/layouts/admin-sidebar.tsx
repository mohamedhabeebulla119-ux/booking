"use client";

import React from "react";
import Link, { useLinkStatus } from "next/link";
import { Logo } from "@/components/common/logo";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BedDouble,
  Coffee,
  CalendarCheck,
  Users,
  CreditCard,
  Star,
  BarChart3,
  Settings,
  ExternalLink,
  ShieldCheck,
  Check,
} from "lucide-react";

function AdminLinkStatus() {
  const { pending } = useLinkStatus();

  return (
    <span role="status" className="ml-auto">
      {pending && (
        <>
          <span aria-hidden="true" className="block size-3 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
          <span className="sr-only">Opening page…</span>
        </>
      )}
    </span>
  );
}

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const [dashboardIntent, setDashboardIntent] = React.useState(false);

  const menuItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Room Inventory", href: "/admin/rooms", icon: BedDouble },
    { label: "Room Types", href: "/admin/room-types", icon: Check },
    { label: "Amenities", href: "/admin/amenities", icon: Coffee },
    { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
    { label: "Guests & CRM", href: "/admin/customers", icon: Users },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Guest Reviews", href: "/admin/reviews", icon: Star },
    { label: "Reports & Analytics", href: "/admin/reports", icon: BarChart3 },
    { label: "Hotel Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white text-neutral-600 min-h-screen p-4 flex flex-col justify-between border-r border-brand-100 shrink-0">
      <div>
        {/* Brand Header */}
        <div className="px-3 py-4 mb-5 border-b border-neutral-200 flex items-center justify-between">
          <Logo href="/admin" subtitle="Hotel admin" />
        </div>

        {/* Menu Items */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href === "/admin" && !isActive && dashboardIntent ? true : undefined}
                onMouseEnter={item.href === "/admin" && !isActive ? () => setDashboardIntent(true) : undefined}
                onMouseLeave={item.href === "/admin" ? () => setDashboardIntent(false) : undefined}
                onBlur={item.href === "/admin" ? () => setDashboardIntent(false) : undefined}
                onFocus={item.href === "/admin" && !isActive ? () => setDashboardIntent(true) : undefined}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all ${
                  isActive
                    ? "bg-brand-600 text-white shadow-md "
                    : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-neutral-500"}`} />
                <span>{item.label}</span>
                <AdminLinkStatus />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Back Link */}
      <div className="pt-4 border-t border-neutral-200 space-y-2.5">
        <div className="px-3 py-2.5 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-brand-600/20 text-brand-600 flex items-center justify-center text-xs font-bold">
            AD
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-bold text-neutral-900 truncate">Administrator</span>
            <span className="text-[10px] text-neutral-500 truncate">hotellbos.com</span>
          </div>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-xl transition-colors"
        >
          <span>View Live Website</span>
          <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
        </Link>
      </div>
    </aside>
  );
};
