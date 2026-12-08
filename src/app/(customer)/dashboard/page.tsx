import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getCurrentUserSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { getCustomerBookings } from "@/features/bookings/server/customer-bookings";
import { formatStayDate } from "@/features/bookings/components/booking-format";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const session = await getCurrentUserSession();
  if (!session) redirect("/login?redirect=/dashboard");

  const [user, bookings] = await Promise.all([
    db.user.findUnique({ where: { id: session.userId }, select: { firstName: true } }),
    getCustomerBookings(session.userId),
  ]);

  const upcoming = bookings
    .filter((b) => b.status === "PENDING" || b.status === "CONFIRMED" || b.status === "CHECKED_IN")
    .sort((a, b) => a.checkInDate.localeCompare(b.checkInDate));
  const completed = bookings.filter((b) => b.status === "CHECKED_OUT");
  const next = upcoming[0];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Welcome back, {user?.firstName || "Guest"}</h1>
          <p className="text-xs text-neutral-500 mt-1">Manage your hotel reservations and account</p>
        </div>
        <Link
          href="/rooms"
          className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
        >
          Book a New Stay
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <p className="text-xs text-neutral-500">Upcoming Stays</p>
          <h3 className="text-2xl font-bold text-neutral-800 mt-1">{upcoming.length}</h3>
          <Link href="/bookings" className="text-xs text-brand-600 mt-2 block hover:underline">
            View booking details →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500">Completed Stays</p>
          <h3 className="text-2xl font-bold text-neutral-800 mt-1">{completed.length}</h3>
          <Link href="/bookings" className="text-xs text-brand-600 mt-2 block hover:underline">
            View booking history →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500">Next Stay</p>
          {next ? (
            <>
              <h3 className="text-lg font-bold text-neutral-800 mt-1">{next.roomTypeName}</h3>
              <span className="text-xs text-neutral-500 mt-1 block">
                {formatStayDate(next.checkInDate)} – {formatStayDate(next.checkOutDate)}
              </span>
            </>
          ) : (
            <>
              <h3 className="text-lg font-bold text-neutral-800 mt-1">No upcoming stay</h3>
              <Link href="/rooms" className="text-xs text-brand-600 mt-2 block hover:underline">
                Browse rooms →
              </Link>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
