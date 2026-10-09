import React from "react";
import Link from "next/link";

export const AdminSidebar: React.FC = () => {
  const menuItems = [
    { label: "Dashboard", href: "/admin" },
    { label: "Rooms", href: "/admin/rooms" },
    { label: "Room Types", href: "/admin/room-types" },
    { label: "Amenities", href: "/admin/amenities" },
    { label: "Bookings", href: "/admin/bookings" },
    { label: "Customers", href: "/admin/customers" },
    { label: "Payments", href: "/admin/payments" },
    { label: "Reviews", href: "/admin/reviews" },
    { label: "Reports", href: "/admin/reports" },
    { label: "Settings", href: "/admin/settings" },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 min-h-screen p-4 flex flex-col justify-between">
      <div>
        <div className="text-xl font-bold text-white px-2 py-4 mb-4 border-b border-slate-800">
          Admin Portal
        </div>
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="pt-4 border-t border-slate-800">
        <Link href="/" className="block px-3 py-2 text-xs text-slate-400 hover:text-white">
          ← Back to Website
        </Link>
      </div>
    </aside>
  );
};
