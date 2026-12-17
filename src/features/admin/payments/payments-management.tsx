"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Plus,
  Search,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  RotateCcw,
  ArrowUpRight,
  TrendingUp,
  Receipt,
  User,
  BedDouble,
  Building,
  Printer,
  Copy,
  Clock,
  Check,
} from "lucide-react";

export interface PaymentItem {
  id: string;
  transactionId?: string | null;
  gateway: string;
  amount: number | string;
  currency: string;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
  paymentMethod?: string | null;
  paidAt?: string | null;
  createdAt: string;
  booking: {
    id: string;
    bookingNumber: string;
    checkInDate: string;
    checkOutDate: string;
    totalAmount: number | string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    room?: {
      roomNumber: string;
      roomType?: {
        name: string;
      };
    };
  };
}

export interface PendingBookingOption {
  id: string;
  bookingNumber: string;
  guestName: string;
  totalAmount: number;
}

interface PaymentsManagementProps {
  initialPayments: PaymentItem[];
  pendingBookings: PendingBookingOption[];
}

export const PaymentsManagement: React.FC<PaymentsManagementProps> = ({
  initialPayments,
  pendingBookings,
}) => {
  const [payments, setPayments] = useState<PaymentItem[]>(initialPayments);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [gatewayFilter, setGatewayFilter] = useState<string>("ALL");

  // Modals
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentItem | null>(null);

  // Form State
  const [selectedBookingId, setSelectedBookingId] = useState(
    pendingBookings[0]?.id || ""
  );
  const [amount, setAmount] = useState(
    pendingBookings[0]?.totalAmount ? String(pendingBookings[0].totalAmount) : ""
  );
  const [gateway, setGateway] = useState("cash");
  const [paymentMethod, setPaymentMethod] = useState("Cash at Front Desk");
  const [referenceNote, setReferenceNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Stats calculation
  const totalSettledVolume = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const completedCount = payments.filter((p) => p.status === "COMPLETED").length;
  const pendingCount = payments.filter((p) => p.status === "PENDING").length;
  const refundedVolume = payments
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  // Process Refund
  const handleRefund = async (paymentId: string, txnId: string) => {
    if (!window.confirm(`Are you sure you want to refund transaction ${txnId}?`)) {
      return;
    }

    try {
      const res = await fetch("/api/v1/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, status: "REFUNDED" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to process refund");
      }

      setPayments(
        payments.map((p) => (p.id === paymentId ? { ...p, status: "REFUNDED" } : p))
      );
      setSuccessMessage(`Transaction ${txnId} marked as REFUNDED.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      alert("Refund error: " + err.message);
    }
  };

  // Record Offline Payment
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (!selectedBookingId || !amount) {
        throw new Error("Please select a booking and specify amount.");
      }

      const res = await fetch("/api/v1/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBookingId,
          amount: Number(amount),
          gateway,
          paymentMethod,
          referenceNote,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to record payment");
      }

      setPayments([data.data, ...payments]);
      setSuccessMessage(data.message || "Payment recorded successfully!");
      setIsRecordModalOpen(false);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter
  const filteredPayments = payments.filter((p) => {
    const q = searchQuery.toLowerCase();
    const guestName = `${p.booking?.user?.firstName || ""} ${
      p.booking?.user?.lastName || ""
    }`.toLowerCase();
    const matchesSearch =
      (p.transactionId && p.transactionId.toLowerCase().includes(q)) ||
      (p.booking?.bookingNumber && p.booking.bookingNumber.toLowerCase().includes(q)) ||
      guestName.includes(q) ||
      (p.paymentMethod && p.paymentMethod.toLowerCase().includes(q)) ||
      p.gateway.toLowerCase().includes(q);

    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    const matchesGateway = gatewayFilter === "ALL" || p.gateway.toLowerCase() === gatewayFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesGateway;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "PENDING":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "REFUNDED":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-neutral-100 text-neutral-700 border-neutral-200";
    }
  };

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-16">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Payment Transactions & Settlements
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 7
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Audit guest credit card authorizations, cash desk settlements, and refund vouchers.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMessage("");
            setIsRecordModalOpen(true);
          }}
          className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ RECORD OFFLINE PAYMENT</span>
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

      {/* 3. KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Settled Volume</p>
            <p className="text-2xl font-bold text-brand-900 mt-1 font-mono">
              ${totalSettledVolume.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Completed Txns</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1 font-mono">{completedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Pending</p>
            <p className="text-2xl font-bold text-amber-700 mt-1 font-mono">{pendingCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-red-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-600">Refunded</p>
            <p className="text-2xl font-bold text-red-700 mt-1 font-mono">
              ${refundedVolume.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 4. Filters & Search */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by transaction ID, reservation #, guest name, or method..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { key: "ALL", label: `All (${payments.length})` },
              { key: "COMPLETED", label: `Completed (${completedCount})` },
              { key: "PENDING", label: `Pending (${pendingCount})` },
              { key: "REFUNDED", label: `Refunded` },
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

      {/* 5. Payments Table / Empty State */}
      {filteredPayments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-1">
            No Payment Transactions Found
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {payments.length === 0
              ? "All dummy payment records have been deleted from the database. When guests pay online or at reception desk, transactions will appear here live."
              : "No payment records match your search or status filter. Try clearing the filters."}
          </p>
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ RECORD FIRST TRANSACTION</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-xs">
              <thead className="bg-neutral-50 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 text-left">Transaction ID</th>
                  <th className="px-5 py-3.5 text-left">Reservation & Guest</th>
                  <th className="px-5 py-3.5 text-left">Channel / Gateway</th>
                  <th className="px-5 py-3.5 text-left">Settlement Amount</th>
                  <th className="px-5 py-3.5 text-left">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {filteredPayments.map((p) => {
                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Txn ID */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(p)}
                          className="font-mono font-bold text-brand-700 hover:text-brand-900 text-xs hover:underline flex items-center space-x-1"
                        >
                          <span>{p.transactionId || `TXN-${p.id.slice(0, 8)}`}</span>
                          <Receipt className="w-3 h-3 text-neutral-400" />
                        </button>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {new Date(p.createdAt).toLocaleString()}
                        </p>
                      </td>

                      {/* Booking & Guest */}
                      <td className="px-5 py-4">
                        <p className="font-mono font-bold text-neutral-900">
                          {p.booking?.bookingNumber}
                        </p>
                        <p className="text-[11px] text-neutral-600">
                          {p.booking?.user?.firstName} {p.booking?.user?.lastName}
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          Room #{p.booking?.room?.roomNumber || "TBD"}
                        </p>
                      </td>

                      {/* Gateway & Method */}
                      <td className="px-5 py-4">
                        <span className="font-semibold text-neutral-900 block">
                          {p.paymentMethod || p.gateway.toUpperCase()}
                        </span>
                        <span className="text-[10px] text-neutral-400 uppercase font-mono">
                          via {p.gateway}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4 font-mono">
                        <span className="font-bold text-neutral-900 text-sm">
                          ${Number(p.amount).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-neutral-400 ml-1">
                          {p.currency || "USD"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(
                            p.status
                          )}`}
                        >
                          {p.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(p)}
                            className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[11px] font-bold border border-neutral-200 transition inline-flex items-center space-x-1"
                            title="Print / View Receipt"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Receipt</span>
                          </button>

                          {p.gateway === "payments.lk" && p.status === "COMPLETED" && (
                            <span className="text-xs text-neutral-600">Refund via Payments.lk</span>
                          )}
                          {p.gateway !== "payments.lk" && p.status === "COMPLETED" && (
                            <button
                              type="button"
                              onClick={() => handleRefund(p.id, p.transactionId || p.id)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition"
                              title="Process Refund"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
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

      {/* 6. MODAL: Record Offline Payment */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsRecordModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                Record Offline Payment
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Log cash, terminal card transactions, or bank wire payments.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-4">
              {/* Select Booking */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Select Reservation *
                </label>
                {pendingBookings.length > 0 ? (
                  <select
                    value={selectedBookingId}
                    onChange={(e) => {
                      setSelectedBookingId(e.target.value);
                      const b = pendingBookings.find((x) => x.id === e.target.value);
                      if (b) setAmount(String(b.totalAmount));
                    }}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 text-neutral-800 font-bold"
                  >
                    {pendingBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingNumber} - {b.guestName} (${b.totalAmount})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                    No active reservations found to record payments for. Create a reservation in Admin Page 5 first.
                  </div>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Payment Amount ($ USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="250.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono font-bold bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Method */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Payment Channel / Gateway *
                </label>
                <select
                  value={gateway}
                  onChange={(e) => {
                    setGateway(e.target.value);
                    if (e.target.value === "cash") setPaymentMethod("Cash at Front Desk");
                    else if (e.target.value === "card_present") setPaymentMethod("Credit Card (POS Terminal)");
                    else if (e.target.value === "bank_transfer") setPaymentMethod("Direct Bank Wire");
                  }}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-bold text-neutral-800"
                >
                  <option value="cash">Cash at Front Desk</option>
                  <option value="card_present">Credit Card (POS Terminal)</option>
                  <option value="bank_transfer">Direct Bank Transfer</option>
                  <option value="payhere">PayHere Gateway</option>
                  <option value="stripe">Stripe Online</option>
                </select>
              </div>

              {/* Reference Note */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Transaction Notes / Receipt #
                </label>
                <input
                  type="text"
                  placeholder="Terminal approval code or cash slip #"
                  value={referenceNote}
                  onChange={(e) => setReferenceNote(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || pendingBookings.length === 0}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition"
                >
                  {isSubmitting ? "Recording..." : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: Official Payment Receipt */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Brand Header */}
            <div className="text-center pb-5 border-b border-dashed border-neutral-200">
              <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm mx-auto mb-2 shadow-sm">
                HB
              </div>
              <h3 className="text-xl font-bold text-neutral-900 tracking-wider">
                HOTELLBOS
              </h3>
              <p className="text-[10px] text-brand-700 font-bold uppercase tracking-wide mt-0.5">
                Official Payment Receipt
              </p>
              <p className="text-[11px] text-neutral-400 mt-1">hotellbos.com • Luxury Resorts</p>
            </div>

            {/* Receipt Body */}
            <div className="py-4 space-y-3.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-100 font-mono">
                <span className="text-neutral-500">Receipt Ref:</span>
                <span className="font-bold text-neutral-900">
                  {selectedReceipt.transactionId || selectedReceipt.id.slice(0, 12)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-neutral-100 font-mono">
                <span className="text-neutral-500">Date & Time:</span>
                <span className="text-neutral-800">
                  {new Date(selectedReceipt.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Guest Name:</span>
                <span className="font-bold text-neutral-900">
                  {selectedReceipt.booking?.user?.firstName}{" "}
                  {selectedReceipt.booking?.user?.lastName}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-neutral-100 font-mono">
                <span className="text-neutral-500">Booking Ref:</span>
                <span className="font-bold text-brand-700">
                  {selectedReceipt.booking?.bookingNumber}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Payment Channel:</span>
                <span className="font-semibold text-neutral-800">
                  {selectedReceipt.paymentMethod || selectedReceipt.gateway.toUpperCase()}
                </span>
              </div>

              {/* Amount Highlight */}
              <div className="bg-neutral-50 border border-neutral-200 text-neutral-900 p-4 rounded-2xl flex items-center justify-between font-mono mt-3">
                <div>
                  <p className="text-[10px] text-neutral-400 uppercase tracking-wider">
                    Total Settled
                  </p>
                  <p className="text-xl font-bold text-brand-400">
                    ${Number(selectedReceipt.amount).toFixed(2)}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 font-bold border border-brand-200 uppercase">
                  {selectedReceipt.status}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-bold hover:bg-neutral-50 transition inline-flex items-center space-x-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
