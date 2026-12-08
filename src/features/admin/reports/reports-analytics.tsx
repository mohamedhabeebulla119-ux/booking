"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Calendar,
  BedDouble,
  Users,
  CreditCard,
  Download,
  Printer,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  PieChart,
  Percent,
  Layers,
  Building,
  ShieldCheck,
  ChevronRight,
  Filter,
  Check,
} from "lucide-react";

export interface BookingReportItem {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  roomNumber: string;
  roomTypeName: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  totalAmount: number;
  subTotal: number;
  taxAmount: number;
  serviceCharge: number;
  currency: string;
  status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
  createdAt: string;
  paymentGateway?: string;
  paymentStatus?: string;
}

export interface RoomInventoryMetric {
  id: string;
  roomNumber: string;
  floor: number;
  status: "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE";
  roomTypeName: string;
  basePrice: number;
}

export interface RoomTypePerformance {
  id: string;
  name: string;
  basePrice: number;
  totalRooms: number;
}

interface ReportsAnalyticsProps {
  bookings: BookingReportItem[];
  rooms: RoomInventoryMetric[];
  roomTypes: RoomTypePerformance[];
}

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({
  bookings,
  rooms,
  roomTypes,
}) => {
  const [timeHorizon, setTimeHorizon] = useState<"30D" | "90D" | "YTD" | "ALL">("ALL");
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  // Filter bookings based on selected Time Horizon
  const filteredBookings = useMemo(() => {
    if (timeHorizon === "ALL") return bookings;

    const now = new Date();
    let cutoff = new Date();

    if (timeHorizon === "30D") {
      cutoff.setDate(now.getDate() - 30);
    } else if (timeHorizon === "90D") {
      cutoff.setDate(now.getDate() - 90);
    } else if (timeHorizon === "YTD") {
      cutoff = new Date(now.getFullYear(), 0, 1);
    }

    return bookings.filter((b) => new Date(b.createdAt) >= cutoff);
  }, [bookings, timeHorizon]);

  // Key Hospitality Industry Metrics Calculations
  const metrics = useMemo(() => {
    const validBookings = filteredBookings.filter((b) => b.status !== "CANCELLED");
    const cancelledBookings = filteredBookings.filter((b) => b.status === "CANCELLED");

    const totalRevenue = validBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalTaxCollected = validBookings.reduce((sum, b) => sum + b.taxAmount, 0);
    const totalServiceCharge = validBookings.reduce((sum, b) => sum + b.serviceCharge, 0);

    const totalNightsSold = validBookings.reduce((sum, b) => sum + b.totalNights, 0);
    const totalReservations = validBookings.length;

    // Average Length of Stay (ALOS)
    const alos = totalReservations > 0 ? (totalNightsSold / totalReservations).toFixed(1) : "0.0";

    // Average Daily Rate (ADR) = Total Room Revenue / Total Nights Sold
    const adr = totalNightsSold > 0 ? Math.round(totalRevenue / totalNightsSold) : 0;

    // Total Physical Inventory
    const totalRoomsCount = rooms.length;

    // RevPAR (Revenue Per Available Room)
    // RevPAR = Total Revenue / (Total Rooms * Days in Period or 30 days default)
    const periodDays = timeHorizon === "30D" ? 30 : timeHorizon === "90D" ? 90 : 365;
    const totalAvailableRoomNights = Math.max(totalRoomsCount * periodDays, 1);
    const revpar = totalRoomsCount > 0 ? Math.round(totalRevenue / totalRoomsCount) : 0;

    // Live Occupancy Rate
    const occupiedRooms = rooms.filter((r) => r.status !== "AVAILABLE").length;
    const occupancyRate = totalRoomsCount > 0 ? Math.round((occupiedRooms / totalRoomsCount) * 100) : 0;

    // Cancellation Rate
    const totalAttempted = filteredBookings.length;
    const cancellationRate = totalAttempted > 0 ? Math.round((cancelledBookings.length / totalAttempted) * 100) : 0;

    return {
      totalRevenue,
      totalTaxCollected,
      totalServiceCharge,
      totalNightsSold,
      totalReservations,
      alos,
      adr,
      revpar,
      occupancyRate,
      cancellationRate,
      cancelledCount: cancelledBookings.length,
      totalRoomsCount,
    };
  }, [filteredBookings, rooms, timeHorizon]);

  // Monthly Revenue Data for Chart
  const monthlyRevenueData = useMemo(() => {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const currentYear = new Date().getFullYear();
    const map: Record<string, { revenue: number; nights: number; count: number }> = {};

    months.forEach((m) => {
      map[m] = { revenue: 0, nights: 0, count: 0 };
    });

    filteredBookings.forEach((b) => {
      if (b.status === "CANCELLED") return;
      const d = new Date(b.createdAt);
      const m = months[d.getMonth()];
      if (map[m]) {
        map[m].revenue += b.totalAmount;
        map[m].nights += b.totalNights;
        map[m].count += 1;
      }
    });

    const maxRev = Math.max(...Object.values(map).map((v) => v.revenue), 1000);

    return months.map((month) => ({
      month,
      revenue: map[month].revenue,
      nights: map[month].nights,
      count: map[month].count,
      heightPct: Math.round((map[month].revenue / maxRev) * 100),
    }));
  }, [filteredBookings]);

  // Room Type Performance Breakdown
  const roomTypeStats = useMemo(() => {
    const stats: Record<string, { name: string; revenue: number; nights: number; count: number }> = {};

    roomTypes.forEach((rt) => {
      stats[rt.name] = { name: rt.name, revenue: 0, nights: 0, count: 0 };
    });

    filteredBookings.forEach((b) => {
      if (b.status === "CANCELLED") return;
      const type = b.roomTypeName || "Standard Suite";
      if (!stats[type]) {
        stats[type] = { name: type, revenue: 0, nights: 0, count: 0 };
      }
      stats[type].revenue += b.totalAmount;
      stats[type].nights += b.totalNights;
      stats[type].count += 1;
    });

    const totalRev = metrics.totalRevenue || 1;

    return Object.values(stats)
      .map((item) => ({
        ...item,
        percentage: Math.round((item.revenue / totalRev) * 100),
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredBookings, roomTypes, metrics.totalRevenue]);

  // Payment Channel Breakdown
  const paymentChannelStats = useMemo(() => {
    const channels: Record<string, number> = {
      "Credit / Debit Card (Stripe)": 0,
      "Local Gateway (PayHere)": 0,
      "Cash at Front Desk": 0,
      "Bank Transfer / Wire": 0,
    };

    filteredBookings.forEach((b) => {
      if (b.status === "CANCELLED") return;
      const gw = (b.paymentGateway || "").toLowerCase();
      if (gw.includes("stripe") || gw.includes("card")) {
        channels["Credit / Debit Card (Stripe)"] += b.totalAmount;
      } else if (gw.includes("payhere")) {
        channels["Local Gateway (PayHere)"] += b.totalAmount;
      } else if (gw.includes("bank") || gw.includes("wire")) {
        channels["Bank Transfer / Wire"] += b.totalAmount;
      } else {
        channels["Cash at Front Desk"] += b.totalAmount;
      }
    });

    const total = metrics.totalRevenue || 1;

    return Object.entries(channels).map(([channel, amount]) => ({
      channel,
      amount,
      percentage: Math.round((amount / total) * 100),
    }));
  }, [filteredBookings, metrics.totalRevenue]);

  // Export CSV Functionality
  const handleExportCSV = () => {
    if (filteredBookings.length === 0) {
      alert("No reservation data available to export.");
      return;
    }

    const headers = [
      "Booking Ref",
      "Guest Name",
      "Guest Email",
      "Room Type",
      "Room Number",
      "Check-In",
      "Check-Out",
      "Nights",
      "Status",
      "Subtotal",
      "Tax Amount",
      "Service Charge",
      "Total Amount",
      "Currency",
      "Created Date",
    ];

    const rows = filteredBookings.map((b) => [
      `"${b.bookingNumber}"`,
      `"${b.guestName}"`,
      `"${b.guestEmail}"`,
      `"${b.roomTypeName}"`,
      `"${b.roomNumber}"`,
      `"${new Date(b.checkInDate).toLocaleDateString()}"`,
      `"${new Date(b.checkOutDate).toLocaleDateString()}"`,
      b.totalNights,
      `"${b.status}"`,
      b.subTotal,
      b.taxAmount,
      b.serviceCharge,
      b.totalAmount,
      `"${b.currency}"`,
      `"${new Date(b.createdAt).toLocaleDateString()}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `HotellBos_Financial_Report_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* 1. Header with Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 tracking-wide">
                Executive Reports & Business Intelligence
              </h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                Financial yield, RevPAR, ADR, occupancy trends, and room performance metrics for HotellBos
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Time Horizon Selector */}
          <div className="flex items-center space-x-1 p-1 bg-neutral-50 rounded-xl border border-neutral-200">
            {(["30D", "90D", "YTD", "ALL"] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimeHorizon(period)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  timeHorizon === period
                    ? "bg-brand-600 text-white shadow"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {period === "30D"
                  ? "Last 30 Days"
                  : period === "90D"
                  ? "Quarter (90D)"
                  : period === "YTD"
                  ? "Year to Date"
                  : "All-Time"}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-neutral-800 border border-neutral-200 text-xs font-bold shadow-sm transition-all hover:text-neutral-900 active:scale-95"
            title="Download CSV spreadsheet"
          >
            <Download className="w-4 h-4 text-brand-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Executive Hospitality KPIs Grid (6 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Gross Revenue */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-600/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Gross Revenue
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            ${metrics.totalRevenue.toLocaleString()}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2 flex items-center space-x-1">
            <TrendingUp className="w-3 h-3 text-emerald-700" />
            <span>Net of cancellations</span>
          </p>
        </div>

        {/* ADR (Average Daily Rate) */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              ADR (Daily Rate)
            </span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            ${metrics.adr.toLocaleString()}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2">
            Per occupied suite / night
          </p>
        </div>

        {/* RevPAR (Revenue Per Available Room) */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              RevPAR Index
            </span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            ${metrics.revpar.toLocaleString()}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2">
            Yield across {metrics.totalRoomsCount} rooms
          </p>
        </div>

        {/* Live Occupancy % */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Occupancy Rate
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-700">
            {metrics.occupancyRate}%
          </div>
          <p className="text-[10px] text-neutral-500 mt-2">
            Active rooms filled
          </p>
        </div>

        {/* Total Room Nights Sold */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Nights Sold
            </span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            {metrics.totalNightsSold}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2">
            Across {metrics.totalReservations} stays (ALOS: {metrics.alos}d)
          </p>
        </div>

        {/* Cancellation Rate */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-red-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Cancellation Rate
            </span>
            <div className="p-2 rounded-xl bg-red-50 text-red-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            {metrics.cancellationRate}%
          </div>
          <p className="text-[10px] text-neutral-500 mt-2">
            {metrics.cancelledCount} cancelled bookings
          </p>
        </div>
      </div>

      {/* 3. Monthly Revenue Yield Chart */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 gap-2">
          <div>
            <h2 className="text-base font-bold text-neutral-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-brand-600" />
              <span>Monthly Revenue Yield & Seasonality</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Cumulative booking revenue across the 12 calendar months ({timeHorizon} filter applied)
            </p>
          </div>

          {hoveredMonth && (
            <div className="text-xs px-3 py-1 rounded-xl bg-brand-600/20 border border-brand-600/30 text-brand-600 font-mono font-bold animate-in fade-in">
              Month: {hoveredMonth}
            </div>
          )}
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-6 pb-2">
          <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 px-2">
            {monthlyRevenueData.map((d) => {
              const isHovered = hoveredMonth === d.month;
              return (
                <div
                  key={d.month}
                  className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                  onMouseEnter={() => setHoveredMonth(`${d.month} • $${d.revenue.toLocaleString()} (${d.nights} nights)`)}
                  onMouseLeave={() => setHoveredMonth(null)}
                >
                  {/* Tooltip on hover */}
                  <div
                    className={`text-[10px] font-mono text-emerald-700 mb-1 transition-all ${
                      isHovered || d.revenue > 0 ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    ${d.revenue > 0 ? (d.revenue > 999 ? `${(d.revenue / 1000).toFixed(1)}k` : d.revenue) : 0}
                  </div>

                  {/* Bar pillar */}
                  <div className="w-full max-w-[40px] bg-neutral-50 rounded-t-xl overflow-hidden flex items-end h-36">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        isHovered
                          ? "bg-brand-600 shadow-sm "
                          : d.revenue > 0
                          ? "bg-brand-600"
                          : "bg-neutral-100 h-1"
                      }`}
                      style={{
                        height: d.revenue > 0 ? `${Math.max(d.heightPct, 8)}%` : "4px",
                      }}
                    />
                  </div>

                  {/* Month Label */}
                  <span
                    className={`text-[11px] font-bold mt-2 transition-colors ${
                      isHovered ? "text-brand-600" : "text-neutral-500"
                    }`}
                  >
                    {d.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Two-Column Analytics Layout: Room Performance & Payment Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Room Type Yield Breakdown (7 cols) */}
        <section className="lg:col-span-7 bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <div>
              <h2 className="text-base font-bold text-neutral-900 flex items-center space-x-2">
                <BedDouble className="w-4 h-4 text-brand-600" />
                <span>Demand & Revenue by Room Category</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Which suite categories drive highest yield and occupancy share
              </p>
            </div>
            <Link
              href="/admin/room-types"
              className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <span>Room Types</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {roomTypeStats.length > 0 ? (
              roomTypeStats.map((item, idx) => (
                <div key={idx} className="space-y-1.5 p-3 rounded-xl bg-white/[0.02] border border-neutral-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-900">{item.name}</span>
                    <span className="font-bold text-emerald-700">
                      ${item.revenue.toLocaleString()}{" "}
                      <span className="text-[10px] text-neutral-500 font-mono font-normal">
                        ({item.percentage}%)
                      </span>
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2 bg-neutral-50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all duration-500"
                      style={{ width: `${Math.max(item.percentage, 2)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-0.5 font-mono">
                    <span>{item.count} reservations</span>
                    <span>{item.nights} nights occupied</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-neutral-500">
                No room category bookings recorded yet.
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Payment Gateways & Revenue Distribution (5 cols) */}
        <section className="lg:col-span-5 bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <div>
              <h2 className="text-base font-bold text-neutral-900 flex items-center space-x-2">
                <CreditCard className="w-4 h-4 text-brand-600" />
                <span>Payment Settlement Channels</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Breakdown of gateways used by guests
              </p>
            </div>
            <Link
              href="/admin/payments"
              className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <span>Ledger</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {paymentChannelStats.map((ch, idx) => (
              <div key={idx} className="space-y-1.5 p-3 rounded-xl bg-white/[0.02] border border-neutral-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-neutral-800">{ch.channel}</span>
                  <span className="font-mono font-bold text-neutral-900">
                    ${ch.amount.toLocaleString()}
                  </span>
                </div>

                <div className="h-2 bg-neutral-50 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-50 transition-all duration-500"
                    style={{ width: `${Math.max(ch.percentage, 2)}%` }}
                  />
                </div>

                <div className="text-right text-[10px] text-neutral-500 font-mono">
                  {ch.percentage}% of settled revenue
                </div>
              </div>
            ))}
          </div>

          {/* Tax & Service Charge Audit Card */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Tax & Surcharge Collections
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">Collected VAT / Taxes:</span>
              <span className="font-mono font-bold text-neutral-900">
                ${metrics.totalTaxCollected.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">Staff Service Charges:</span>
              <span className="font-mono font-bold text-neutral-900">
                ${metrics.totalServiceCharge.toLocaleString()}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 5. Comprehensive Financial Ledger Table & Audit Summary */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 gap-2">
          <div>
            <h2 className="text-base font-bold text-neutral-900 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-700" />
              <span>Recent Financial Audit Trail ({filteredBookings.length} records)</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Chronological log of guest folio check-ins and revenue settlements
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-700 border border-emerald-600/30 text-xs font-bold hover:bg-emerald-600 hover:text-white transition-colors flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Excel / CSV</span>
            </button>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="py-12 text-center text-xs text-neutral-500 space-y-2">
            <BarChart3 className="w-8 h-8 text-neutral-500 mx-auto" />
            <p className="font-bold text-neutral-900">No Financial Records in this Horizon</p>
            <p className="text-[11px] text-neutral-500">
              Try switching to &ldquo;All-Time&rdquo; to view past reservation reports.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="py-3 px-3 rounded-l-xl">Folio Ref</th>
                  <th className="py-3 px-3">Guest</th>
                  <th className="py-3 px-3">Suite</th>
                  <th className="py-3 px-3">Dates</th>
                  <th className="py-3 px-3 text-center">Nights</th>
                  <th className="py-3 px-3 text-right">Subtotal</th>
                  <th className="py-3 px-3 text-right">Tax / SC</th>
                  <th className="py-3 px-3 text-right">Total Amount</th>
                  <th className="py-3 px-3 text-center rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {filteredBookings.slice(0, 15).map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-brand-600">
                      {b.bookingNumber}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-neutral-900">{b.guestName}</div>
                      <div className="text-[10px] text-neutral-500 font-mono">{b.guestEmail}</div>
                    </td>
                    <td className="py-3 px-3 text-neutral-600">
                      <div>{b.roomTypeName}</div>
                      <div className="text-[10px] text-neutral-500">Room #{b.roomNumber}</div>
                    </td>
                    <td className="py-3 px-3 text-neutral-600 text-[11px]">
                      {new Date(b.checkInDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      –{" "}
                      {new Date(b.checkOutDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-neutral-600">
                      {b.totalNights}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-neutral-600">
                      ${b.subTotal.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-neutral-500 text-[11px]">
                      +${(b.taxAmount + b.serviceCharge).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-neutral-900">
                      ${b.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          b.status === "CHECKED_IN"
                            ? "bg-brand-50 text-brand-600 border-brand-200"
                            : b.status === "CHECKED_OUT"
                            ? "bg-brand-50 text-brand-600 border-brand-200"
                            : b.status === "CONFIRMED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : b.status === "CANCELLED"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
