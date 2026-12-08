import React from "react";
import Link from "next/link";
import { db } from "@/lib/db/client";
import { formatCurrency } from "@/utils/currency";
import {
  BedDouble,
  CalendarCheck,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  ArrowDownRight,
  RefreshCw,
  Check,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let totalRooms = 0;
  let availableRooms = 0;
  let cleaningRooms = 0;
  let occupiedRooms = 0;
  let totalBookings = 0;
  let totalCustomers = 0;
  let totalRevenue = 0;
  let recentBookings: any[] = [];
  let rooms: any[] = [];

  try {
    const [
      roomsCount,
      availCount,
      cleaningCount,
      bookingsCount,
      usersCount,
      revenueAgg,
      recentList,
      roomsList,
    ] = await Promise.all([
      db.room.count(),
      db.room.count({ where: { status: "AVAILABLE" } }),
      db.room.count({ where: { status: "MAINTENANCE" } }),
      db.booking.count(),
      db.user.count({ where: { role: { name: "CUSTOMER" } } }),
      db.booking.aggregate({ _sum: { totalAmount: true } }),
      db.booking.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          user: true,
          room: { include: { roomType: true } },
        },
      }),
      db.room.findMany({
        include: { roomType: true },
        orderBy: { roomNumber: "asc" },
      }),
    ]);

    totalRooms = roomsCount;
    availableRooms = availCount;
    cleaningRooms = cleaningCount;
    occupiedRooms = totalRooms > (availableRooms + cleaningRooms) ? totalRooms - availableRooms - cleaningRooms : 0;
    totalBookings = bookingsCount;
    totalCustomers = usersCount;
    totalRevenue = Number(revenueAgg._sum.totalAmount || 0);
    recentBookings = recentList;
    rooms = roomsList;
  } catch (error) {
    console.error("Dashboard database query error:", error);
  }

  const occupancyRate =
    totalRooms > 0
      ? Math.round(((totalRooms - availableRooms) / totalRooms) * 100)
      : 0;

  const stats = [
    {
      label: "Total Reservations",
      value: totalBookings.toString(),
      subtext: "Verified bookings in database",
      icon: CalendarCheck,
      color: "text-brand-600 bg-brand-50 border-brand-200",
    },
    {
      label: "Live Occupancy",
      value: `${occupancyRate}%`,
      subtext: `${availableRooms} of ${totalRooms} rooms available`,
      icon: BedDouble,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
    {
      label: "Collected Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      subtext: "Confirmed guest folios",
      icon: DollarSign,
      color: "text-brand-600 bg-brand-600/10 border-brand-600/20",
    },
    {
      label: "Guest Directory",
      value: totalCustomers.toString(),
      subtext: "Active customer accounts",
      icon: Users,
      color: "text-brand-600 bg-brand-50 border-brand-200",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto text-neutral-800">
      {/* 1. Header: Title, Description & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Executive Operations Dashboard
            </h1>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-brand-600/10 text-brand-600 border border-brand-600/20">
              Live PMS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1 font-light">
            Real-time occupancy, reservation operations, and room inventory management.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/room-types"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-bold shadow-sm transition"
          >
            <Check className="w-3.5 h-3.5 text-brand-600" />
            <span>Room Types</span>
          </Link>

          <Link
            href="/admin/rooms"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-bold shadow-sm transition"
          >
            <BedDouble className="w-3.5 h-3.5 text-neutral-500" />
            <span>Manage Rooms</span>
          </Link>

          <Link
            href="/admin/bookings"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Walk-In Booking</span>
          </Link>
        </div>
      </div>

      {/* 2. Operational Alert Banner */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-neutral-900">
              Front Desk Operations Active
            </p>
            <p className="text-neutral-500 font-light text-[11px]">
              {availableRooms} suites ready for check-in • Database synchronized with hotellbos.com
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-semibold text-neutral-700">{availableRooms} Available</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
            <span className="font-semibold text-neutral-700">{occupiedRooms > 0 ? occupiedRooms : 0} Occupied</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="font-semibold text-neutral-700">{cleaningRooms} Cleaning / Maint</span>
          </div>
        </div>
      </div>

      {/* 3. KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-neutral-200/90 shadow-sm flex flex-col justify-between hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  {s.label}
                </span>
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${s.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4">
                <p className="text-3xl font-bold text-neutral-900 tracking-tight">
                  {s.value}
                </p>
                <p className="text-[11px] text-neutral-500 mt-1 font-medium">
                  {s.subtext}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Two-Column Operations Layout: Live Room Grid (7 cols) + Recent Reservations (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Live Physical Room Inventory Grid */}
        <section className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-neutral-200/90 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Live Physical Room Inventory
              </h2>
              <p className="text-xs text-neutral-500 font-light mt-0.5">
                Current operational status across all rooms and suites.
              </p>
            </div>
            <Link
              href="/admin/rooms"
              className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <span>Manage All Rooms</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rooms.length > 0 ? (
              rooms.map((room) => {
                const isAvail = room.status === "AVAILABLE";
                const isOccupied = room.status === "OCCUPIED";
                const isCleaning = room.status === "CLEANING" || room.status === "MAINTENANCE";

                return (
                  <div
                    key={room.id}
                    className="p-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/50 hover:bg-neutral-50 transition flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg">
                        Room {room.roomNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          isAvail
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : isOccupied
                            ? "bg-brand-50 text-brand-800 border-brand-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {room.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-neutral-900">
                        {room.roomType?.name || `Suite ${room.roomNumber}`}
                      </h3>
                      <p className="text-[11px] text-neutral-500 font-light mt-0.5">
                        Floor {room.floor} • Max {room.roomType?.maxAdults || 2} Adults
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between text-xs">
                      <span className="font-bold text-neutral-900">
                        ${room.customPrice || room.roomType?.basePrice || 280}{" "}
                        <span className="text-[10px] text-neutral-400 font-normal">/ night</span>
                      </span>
                      <Link
                        href={`/admin/rooms`}
                        className="text-[11px] font-bold text-brand-600 hover:underline"
                      >
                        Edit Room →
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              /* Fallback sample physical rooms if database empty */
              <div className="col-span-full py-12 px-6 text-center bg-neutral-50/50 rounded-2xl border border-dashed border-neutral-200 space-y-3">
                <BedDouble className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="font-bold text-base text-neutral-800">
                  No Physical Rooms Created Yet
                </p>
                <p className="text-xs text-neutral-500 font-light max-w-sm mx-auto">
                  First configure your Room Types, then add individual room numbers (e.g. 101, 102).
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <Link
                    href="/admin/room-types"
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
                  >
                    + Create Room Type
                  </Link>
                  <Link
                    href="/admin/rooms"
                    className="px-4 py-2 bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-bold rounded-xl shadow-sm transition"
                  >
                    + Add Physical Room
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Recent Bookings & Reservation Activities */}
        <section className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-7 border border-neutral-200/90 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Recent Bookings
              </h2>
              <p className="text-xs text-neutral-500 font-light mt-0.5">
                Latest customer reservations.
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentBookings.length > 0 ? (
              recentBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="p-3.5 rounded-2xl border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-neutral-900">
                      {bk.user?.firstName || "Guest"} {bk.user?.lastName || ""}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      {bk.room?.roomType?.name || "Suite"} • {bk.totalNights} nights
                    </p>
                    <p className="text-[10px] font-mono text-neutral-400">
                      Ref: {bk.bookingNumber}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="font-bold text-neutral-900 block">
                      ${Number(bk.totalAmount || 0)}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {bk.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 space-y-2">
                <CalendarCheck className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-xs font-bold text-neutral-600">No Reservations Yet</p>
                <p className="text-[11px] text-neutral-400 max-w-xs mx-auto">
                  When guests book suites on hotellbos.com, they will appear here in real time.
                </p>
                <Link
                  href="/admin/bookings"
                  className="inline-block mt-2 px-4 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold transition"
                >
                  Create Walk-In
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
