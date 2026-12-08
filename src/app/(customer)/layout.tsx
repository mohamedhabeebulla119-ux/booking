"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { CustomerSidebar } from "@/components/layouts/customer-sidebar";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isBookingFlow = pathname.startsWith("/booking");

  if (isBookingFlow) {
    return (
      <div className="min-h-screen bg-white">
        <main className="w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <CustomerSidebar />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

