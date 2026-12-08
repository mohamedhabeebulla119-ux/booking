"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarCheck,
  Plus,
  Search,
  Filter,
  User,
  BedDouble,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  Luggage,
  LogIn,
  LogOut,
  Ban,
  Trash2,
  Eye,
  FileText,
  Phone,
  Mail,
  ChevronRight,
  ArrowRight,
  Check,
} from "lucide-react";

export interface BookingUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
}

export interface BookingRoomType {
  id: string;
  name: string;
  slug: string;
  basePrice: number | string;
}

export interface BookingRoom {
  id: string;
  roomNumber: string;
  floor: number;
  customPrice?: number | string | null;
  roomType: BookingRoomType;
  images?: { imageUrl: string }[];
}

export interface BookingPayment {
  id: string;
  amount: number | string;
  status: string;
  gateway: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
}

export interface BookingItem {
  id: string;
  bookingNumber: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  totalNights: number;
  currency: string;
  subTotal: number | string;
  taxAmount: number | string;
  serviceCharge: number | string;
  totalAmount: number | string;
  status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
  specialRequests?: string | null;
  createdAt: string;
  user: BookingUser;
  room: BookingRoom;
  payments: BookingPayment[];
}

interface AvailableRoomOption {
  id: string;
  roomNumber: string;
  floor: number;
  price: number;
  roomTypeName: string;
}

interface BookingsManagementProps {
  initialBookings: BookingItem[];
  availableRooms: AvailableRoomOption[];
}

export const BookingsManagement: React.FC<BookingsManagementProps> = ({
  initialBookings,
  availableRooms,
}) => {
  const [bookings, setBookings] = useState<BookingItem[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modals
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [selectedBookingForView, setSelectedBookingForView] = useState<BookingItem | null>(null);

  // Walk-in Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roomId, setRoomId] = useState(availableRooms[0]?.id || "");
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split("T")[0]);
  const [checkOutDate, setCheckOutDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("card_present");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Stats calculation
  const totalCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const checkedInCount = bookings.filter((b) => b.status === "CHECKED_IN").length;
  const checkedOutCount = bookings.filter((b) => b.status === "CHECKED_OUT").length;
  const totalRevenue = bookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  // Status Change Handler
  const handleStatusChange = async (
    bookingId: string,
    newStatus: "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED"
  ) => {
    try {
      const res = await fetch("/api/v1/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update reservation status");
      }

      setBookings(
        bookings.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
      setSuccessMessage(`Reservation status changed to ${newStatus}.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      alert("Status change error: " + err.message);
    }
  };

  // Delete Booking
  const handleDeleteBooking = async (bookingId: string, bookingRef: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete reservation ${bookingRef}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/bookings?id=${bookingId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete reservation");
      }

      setBookings(bookings.filter((b) => b.id !== bookingId));
      setSuccessMessage(`Reservation ${bookingRef} deleted.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      alert("Error deleting reservation: " + err.message);
    }
  };

  // Create Walk-in Reservation
  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (!firstName || !lastName || !email || !roomId) {
        throw new Error("Please complete all required fields.");
      }

      const res = await fetch("/api/v1/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          roomId,
          checkInDate,
          checkOutDate,
          adults: Number(adults),
          children: Number(children),
          paymentMethod,
          specialRequests,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create walk-in reservation");
      }

      setBookings([data.data, ...bookings]);
      setSuccessMessage(`Walk-in reservation ${data.data.bookingNumber} created successfully!`);
      setIsWalkInModalOpen(false);
      resetWalkInForm();
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetWalkInForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setSpecialRequests("");
    setErrorMessage("");
  };

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(q) ||
      `${b.user?.firstName} ${b.user?.lastName}`.toLowerCase().includes(q) ||
      b.user?.email.toLowerCase().includes(q) ||
      b.room?.roomNumber.toLowerCase().includes(q) ||
      b.room?.roomType?.name.toLowerCase().includes(q);

    const matchesStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "CHECKED_IN":
        return "bg-brand-50 text-brand-700 border-brand-200";
      case "CHECKED_OUT":
        return "bg-neutral-100 text-neutral-700 border-neutral-200";
      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-16">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Guest Reservations & Front Desk
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 5
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Manage real-time guest arrivals, check-ins, folio invoices, and front-desk walk-in bookings.
          </p>
        </div>

        <button
          onClick={() => {
            resetWalkInForm();
            setIsWalkInModalOpen(true);
          }}
          className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ NEW WALK-IN RESERVATION</span>
        </button>
      </div>

      {/* 2. Success Banner */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage("")} className="text-emerald-600 hover:text-emerald-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Operational KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Total Bookings</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 font-mono">{totalCount}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Confirmed</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 font-mono">{confirmedCount}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">In-House Guests</p>
          <p className="text-2xl font-bold text-brand-700 mt-1 font-mono">{checkedInCount}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Departed</p>
          <p className="text-2xl font-bold text-neutral-700 mt-1 font-mono">{checkedOutCount}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Gross Revenue</p>
          <p className="text-2xl font-bold text-brand-800 mt-1 font-mono">
            ${totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* 4. Search & Filter Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by reservation # (e.g. HB-BK), guest name, email, or room #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { key: "ALL", label: `All (${bookings.length})` },
              { key: "CONFIRMED", label: `Confirmed (${confirmedCount})` },
              { key: "CHECKED_IN", label: `In-House (${checkedInCount})` },
              { key: "CHECKED_OUT", label: `Departed (${checkedOutCount})` },
              { key: "CANCELLED", label: "Cancelled" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  statusFilter === tab.key
                    ? "bg-brand-600 text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Reservations Table / Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-1">
            No Reservations Found
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {bookings.length === 0
              ? "All dummy bookings have been deleted from the database. When guests book online or walk into reception, their bookings will appear here live."
              : "No reservations match your current search or status filter. Try clearing the filters."}
          </p>
          <button
            onClick={() => {
              resetWalkInForm();
              setIsWalkInModalOpen(true);
            }}
            className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ CREATE FIRST WALK-IN RESERVATION</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-xs">
              <thead className="bg-neutral-50 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 text-left">Ref & Date</th>
                  <th className="px-5 py-3.5 text-left">Lead Guest</th>
                  <th className="px-5 py-3.5 text-left">Assigned Room</th>
                  <th className="px-5 py-3.5 text-left">Stay Period</th>
                  <th className="px-5 py-3.5 text-left">Folio Total</th>
                  <th className="px-5 py-3.5 text-left">Status</th>
                  <th className="px-5 py-3.5 text-right">Front Desk Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {filteredBookings.map((b) => {
                  const checkInFormatted = new Date(b.checkInDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                  const checkOutFormatted = new Date(b.checkOutDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });

                  return (
                    <tr key={b.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Booking Number */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedBookingForView(b)}
                          className="font-mono font-bold text-brand-700 hover:text-brand-900 text-xs hover:underline flex items-center space-x-1"
                        >
                          <span>{b.bookingNumber}</span>
                          <Eye className="w-3 h-3 text-neutral-400" />
                        </button>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </p>
                      </td>

                      {/* Lead Guest */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-7 h-7 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center font-bold text-neutral-700 text-[11px] shrink-0">
                            {b.user?.firstName?.[0] || "G"}
                          </div>
                          <div>
                            <p className="font-bold text-neutral-900">
                              {b.user ? `${b.user.firstName} ${b.user.lastName}` : "Guest Customer"}
                            </p>
                            <p className="text-[10px] text-neutral-400">{b.user?.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Room */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded text-[11px] text-neutral-900">
                            #{b.room?.roomNumber || "TBD"}
                          </span>
                          <span className="text-[11px] font-medium text-neutral-700 truncate max-w-[140px]">
                            {b.room?.roomType?.name || "Suite"}
                          </span>
                        </div>
                        <p className="text-[10px] text-neutral-400 mt-0.5">Floor {b.room?.floor || 1}</p>
                      </td>

                      {/* Stay Period */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-neutral-800">
                          {checkInFormatted} → {checkOutFormatted}
                        </p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {b.totalNights} Night{b.totalNights > 1 ? "s" : ""} • {b.adults} Adults
                        </p>
                      </td>

                      {/* Total */}
                      <td className="px-5 py-4 font-mono">
                        <p className="font-bold text-neutral-900 text-sm">
                          ${Number(b.totalAmount).toLocaleString()}
                        </p>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          {b.payments?.length > 0 ? "✓ Paid" : "Pay at Desk"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(
                            b.status
                          )}`}
                        >
                          {b.status.replace("_", " ")}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {b.status === "PENDING" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, "CONFIRMED")}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 transition inline-flex items-center space-x-1"
                              title="Confirm Reservation"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Confirm</span>
                            </button>
                          )}

                          {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Cancel reservation ${b.bookingNumber}?`)) {
                                  handleStatusChange(b.id, "CANCELLED");
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold border border-red-200 transition inline-flex items-center space-x-1"
                              title="Cancel Reservation"
                            >
                              <Ban className="w-3 h-3" />
                              <span>Cancel</span>
                            </button>
                          )}

                          {b.status === "CONFIRMED" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, "CHECKED_IN")}
                              className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-[11px] font-bold border border-brand-200 transition inline-flex items-center space-x-1"
                              title="Check In Guest"
                            >
                              <LogIn className="w-3 h-3" />
                              <span>Check In</span>
                            </button>
                          )}

                          {b.status === "CHECKED_IN" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b.id, "CHECKED_OUT")}
                              className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[11px] font-bold border border-neutral-200 transition inline-flex items-center space-x-1"
                              title="Check Out Guest"
                            >
                              <LogOut className="w-3 h-3" />
                              <span>Check Out</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedBookingForView(b)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition"
                            title="View Folio / Details"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id, b.bookingNumber)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition"
                            title="Delete Reservation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. MODAL: Create Walk-in Reservation */}
      {isWalkInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsWalkInModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                Front Desk Walk-In Reservation
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Book a guest directly into an available room with instant folio invoice generation.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreateWalkIn} className="space-y-4">
              {/* Guest Details */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="guest@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 555-0192"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                  />
                </div>
              </div>

              {/* Physical Room Selection */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Assign Room *
                </label>
                {availableRooms.length > 0 ? (
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 text-neutral-800 font-bold"
                  >
                    {availableRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Room #{r.roomNumber} (Floor {r.floor}) - {r.roomTypeName} (${r.price}/nt)
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                    No physical rooms currently available. Please create rooms in Admin Page 2 first.
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Check-in Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Check-out Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>
              </div>

              {/* Guests Count */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Adults
                  </label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                  >
                    {[1, 2, 3, 4, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} Adult{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Children
                  </label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                  >
                    {[0, 1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n} Children
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Payment Collection Status *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-bold text-neutral-800"
                >
                  <option value="card_present">Credit/Debit Card (Terminal Paid)</option>
                  <option value="cash">Cash Paid at Reception</option>
                  <option value="bank_transfer">Direct Bank Wire / Transfer</option>
                  <option value="unpaid">Unpaid (Bill at Check-Out)</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Front Desk Notes / Special Requests
                </label>
                <textarea
                  rows={2}
                  placeholder="Late check-in, honeymoon setup, extra pillows..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsWalkInModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || availableRooms.length === 0}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition"
                >
                  {isSubmitting ? "Creating Reservation..." : "Confirm & Book Guest"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: View Reservation Folio & Voucher Details */}
      {selectedBookingForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedBookingForView(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Voucher Header */}
            <div className="pb-4 border-b border-neutral-100">
              <span className="text-[10px] font-mono uppercase tracking-wide text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200 font-bold">
                HOTELLBOS GUEST FOLIO
              </span>
              <h3 className="text-2xl font-bold text-neutral-900 mt-2">
                {selectedBookingForView.bookingNumber}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Created on {new Date(selectedBookingForView.createdAt).toLocaleString()}
              </p>
            </div>

            {/* Details */}
            <div className="py-4 space-y-4 text-xs">
              {/* Guest Info */}
              <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200/80 space-y-1">
                <p className="font-bold text-neutral-900 text-sm">
                  {selectedBookingForView.user?.firstName} {selectedBookingForView.user?.lastName}
                </p>
                <p className="text-neutral-600 flex items-center space-x-1.5 font-mono">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{selectedBookingForView.user?.email}</span>
                </p>
                {selectedBookingForView.user?.phoneNumber && (
                  <p className="text-neutral-600 flex items-center space-x-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{selectedBookingForView.user.phoneNumber}</span>
                  </p>
                )}
              </div>

              {/* Room & Stay */}
              <div className="grid grid-cols-2 gap-3">
                <div className="border border-neutral-200 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-neutral-400 uppercase">Assigned Room</p>
                  <p className="font-bold text-neutral-900 mt-1">
                    Room #{selectedBookingForView.room?.roomNumber}
                  </p>
                  <p className="text-[11px] text-brand-700">
                    {selectedBookingForView.room?.roomType?.name}
                  </p>
                </div>

                <div className="border border-neutral-200 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-neutral-400 uppercase">Duration</p>
                  <p className="font-bold text-neutral-900 mt-1">
                    {selectedBookingForView.totalNights} Nights
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    {selectedBookingForView.adults} Adults, {selectedBookingForView.children} Children
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="border border-neutral-200 p-3 rounded-xl space-y-1 font-mono">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Check-in:</span>
                  <span className="font-bold text-neutral-900">
                    {new Date(selectedBookingForView.checkInDate).toLocaleDateString()} (3:00 PM)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Check-out:</span>
                  <span className="font-bold text-neutral-900">
                    {new Date(selectedBookingForView.checkOutDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Financial Folio */}
              <div className="bg-neutral-50 border border-neutral-200 text-neutral-900 p-4 rounded-xl space-y-2 font-mono">
                <div className="flex justify-between text-neutral-300 text-[11px]">
                  <span>Room Subtotal:</span>
                  <span>${Number(selectedBookingForView.subTotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-300 text-[11px]">
                  <span>Service Charge:</span>
                  <span>${Number(selectedBookingForView.serviceCharge).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-300 text-[11px]">
                  <span>VAT & Taxes:</span>
                  <span>${Number(selectedBookingForView.taxAmount).toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm">
                  <span>Grand Total:</span>
                  <span className="text-brand-400">
                    ${Number(selectedBookingForView.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Notes */}
              {selectedBookingForView.specialRequests && (
                <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-[11px]">
                  <span className="font-bold text-amber-900">Special Notes: </span>
                  <span className="text-amber-800">{selectedBookingForView.specialRequests}</span>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusBadge(
                  selectedBookingForView.status
                )}`}
              >
                {selectedBookingForView.status.replace("_", " ")}
              </span>

              <button
                type="button"
                onClick={() => setSelectedBookingForView(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition"
              >
                Close Folio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
