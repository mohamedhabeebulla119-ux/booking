import React from "react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";

export const CustomerSidebar: React.FC = () => {
  const menuItems = [
    { label: "My Dashboard", href: "/dashboard" },
    { label: "My Bookings", href: "/bookings" },
    { label: "Profile Settings", href: "/profile" },
    { label: "My Reviews", href: "/reviews" },
    { label: "Notifications", href: "/notifications" },
  ];

  return (
    <aside className="w-60 bg-white border-r border-neutral-200 min-h-screen p-4 flex flex-col justify-between">
      <div>
        <div className="px-2 py-4 mb-2 border-b border-neutral-200">
          <Logo subtitle="My account" />
        </div>
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-brand-600 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="pt-4 border-t border-neutral-100">
        <Link href="/" className="block px-3 py-2 text-xs text-neutral-500 hover:text-brand-600">
          ← Back to Website
        </Link>
      </div>
    </aside>
  );
};
