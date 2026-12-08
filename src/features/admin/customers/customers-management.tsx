"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Globe,
  Calendar,
  DollarSign,
  Crown,
  Star,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  BedDouble,
  FileText,
  Clock,
  ArrowRight,
  User,
  Check,
} from "lucide-react";

export interface CustomerBooking {
  id: string;
  bookingNumber: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  totalAmount: number | string;
  status: string;
  room?: {
    roomNumber: string;
    roomType?: {
      name: string;
    };
  };
}

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  country?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  role?: {
    name: string;
  };
  bookings: CustomerBooking[];
}

interface CustomersManagementProps {
  initialCustomers: CustomerProfile[];
}

export const CustomersManagement: React.FC<CustomersManagementProps> = ({
  initialCustomers,
}) => {
  const [customers, setCustomers] = useState<CustomerProfile[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("ALL");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerProfile | null>(null);
  const [selectedCustomerDossier, setSelectedCustomerDossier] = useState<CustomerProfile | null>(
    null
  );

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("United States");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Stats calculation
  const totalGuests = customers.length;
  const repeatGuests = customers.filter((c) => c.bookings.length > 1).length;
  const totalLifetimeRevenue = customers.reduce((sum, c) => {
    const custSpend = c.bookings
      .filter((b) => b.status !== "CANCELLED")
      .reduce((sub, b) => sub + Number(b.totalAmount || 0), 0);
    return sum + custSpend;
  }, 0);
  const avgSpendPerGuest =
    totalGuests > 0 ? Math.round(totalLifetimeRevenue / totalGuests) : 0;

  // Loyalty Tier Helper
  const getTier = (bookingsCount: number) => {
    if (bookingsCount >= 3) {
      return {
        label: "VIP Elite",
        badge: "bg-brand-50 text-brand-700 border-brand-200",
        icon: Crown,
      };
    } else if (bookingsCount === 2) {
      return {
        label: "Frequent Guest",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: Star,
      };
    } else if (bookingsCount === 1) {
      return {
        label: "First-Time Guest",
        badge: "bg-brand-50 text-brand-700 border-brand-200",
        icon: User,
      };
    }
    return {
      label: "Registered Member",
      badge: "bg-neutral-100 text-neutral-700 border-neutral-200",
      icon: Users,
    };
  };

  const openAddModal = () => {
    setEditingCustomer(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setCountry("United States");
    setErrorMessage("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (c: CustomerProfile) => {
    setEditingCustomer(c);
    setFirstName(c.firstName);
    setLastName(c.lastName);
    setEmail(c.email);
    setPhone(c.phoneNumber || "");
    setCountry(c.country || "United States");
    setErrorMessage("");
    setIsAddModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (!firstName || !lastName || !email) {
        throw new Error("First name, last name, and email are required.");
      }

      if (editingCustomer) {
        // UPDATE
        const res = await fetch("/api/v1/admin/customers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingCustomer.id,
            firstName,
            lastName,
            email,
            phoneNumber: phone,
            country,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to update guest profile");
        }

        setCustomers(
          customers.map((c) => (c.id === editingCustomer.id ? data.data : c))
        );
        setSuccessMessage(`Profile for ${data.data.firstName} ${data.data.lastName} updated!`);
      } else {
        // CREATE
        const res = await fetch("/api/v1/admin/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phoneNumber: phone,
            country,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to create guest profile");
        }

        setCustomers([data.data, ...customers]);
        setSuccessMessage(`Guest ${data.data.firstName} ${data.data.lastName} registered!`);
      }

      setIsAddModalOpen(false);
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete profile for "${name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/customers?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.error || "Failed to delete guest profile");
        return;
      }

      setCustomers(customers.filter((c) => c.id !== id));
      setSuccessMessage(`Profile for "${name}" removed.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      alert("Error deleting guest: " + err.message);
    }
  };

  // Filter
  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phoneNumber && c.phoneNumber.includes(q)) ||
      (c.country && c.country.toLowerCase().includes(q));

    let matchesTier = true;
    if (tierFilter === "VIP") {
      matchesTier = c.bookings.length >= 2;
    } else if (tierFilter === "FIRST_TIME") {
      matchesTier = c.bookings.length === 1;
    } else if (tierFilter === "NEW") {
      matchesTier = c.bookings.length === 0;
    }

    return matchesSearch && matchesTier;
  });

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-16">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Guest Profiles & CRM Directory
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 6
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Track guest loyalty tiers, lifetime booking spend, stay history, and contact dossiers.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ REGISTER NEW GUEST</span>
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

      {/* 3. CRM KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Total Guests</p>
            <p className="text-2xl font-bold text-neutral-900 mt-1 font-mono">{totalGuests}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">VIP & Repeat</p>
            <p className="text-2xl font-bold text-brand-700 mt-1 font-mono">{repeatGuests}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-brand-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Lifetime Revenue</p>
            <p className="text-2xl font-bold text-brand-700 mt-1 font-mono">
              ${totalLifetimeRevenue.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Avg Spend / Guest</p>
            <p className="text-2xl font-bold text-neutral-800 mt-1 font-mono">
              ${avgSpendPerGuest.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600">
            <Check className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 4. Filters & Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guests by name, email, phone, or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { key: "ALL", label: `All Guests (${customers.length})` },
              { key: "VIP", label: `VIP & Repeat (${repeatGuests})` },
              {
                key: "FIRST_TIME",
                label: `First-Time (${customers.filter((c) => c.bookings.length === 1).length})`,
              },
              {
                key: "NEW",
                label: `New Accounts (${customers.filter((c) => c.bookings.length === 0).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTierFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  tierFilter === tab.key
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

      {/* 5. Customers Table / Empty State */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-1">
            No Guests in Directory
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {customers.length === 0
              ? "All dummy guest records have been cleared from the database. When guests register on the site or walk in, they will be listed here."
              : "No guest profiles match the current search or loyalty filter. Try clearing the filter."}
          </p>
          <button
            onClick={openAddModal}
            className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ REGISTER FIRST GUEST PROFILE</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-xs">
              <thead className="bg-neutral-50 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 text-left">Guest Profile</th>
                  <th className="px-5 py-3.5 text-left">Contact Info</th>
                  <th className="px-5 py-3.5 text-left">Origin / Country</th>
                  <th className="px-5 py-3.5 text-left">Loyalty Tier</th>
                  <th className="px-5 py-3.5 text-left">Total Stays</th>
                  <th className="px-5 py-3.5 text-left">Lifetime Spend</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {filteredCustomers.map((c) => {
                  const tier = getTier(c.bookings.length);
                  const TierIcon = tier.icon;
                  const totalSpend = c.bookings
                    .filter((b) => b.status !== "CANCELLED")
                    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

                  return (
                    <tr key={c.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Profile Name & Avatar */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-brand-50 border border-brand-200 text-brand-800 font-bold text-xs flex items-center justify-center shrink-0">
                            {c.firstName?.[0]}
                            {c.lastName?.[0]}
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedCustomerDossier(c)}
                              className="font-bold text-neutral-900 text-xs hover:text-brand-700 hover:underline text-left block"
                            >
                              {c.firstName} {c.lastName}
                            </button>
                            <span className="text-[10px] text-neutral-400">
                              Joined {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4 space-y-1">
                        <div className="flex items-center space-x-1.5 text-neutral-700">
                          <Mail className="w-3 h-3 text-neutral-400" />
                          <span className="font-mono text-[11px]">{c.email}</span>
                        </div>
                        {c.phoneNumber && (
                          <div className="flex items-center space-x-1.5 text-neutral-500">
                            <Phone className="w-3 h-3 text-neutral-400" />
                            <span className="font-mono text-[11px]">{c.phoneNumber}</span>
                          </div>
                        )}
                      </td>

                      {/* Country */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
                          <Globe className="w-3 h-3 text-neutral-400" />
                          <span>{c.country || "International"}</span>
                        </span>
                      </td>

                      {/* Loyalty Tier */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${tier.badge}`}
                        >
                          <TierIcon className="w-3 h-3" />
                          <span>{tier.label}</span>
                        </span>
                      </td>

                      {/* Stays Count */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-neutral-900 font-mono">
                          {c.bookings.length} Reservation{c.bookings.length === 1 ? "" : "s"}
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          {c.bookings.reduce((sum, b) => sum + (b.totalNights || 1), 0)} Nights Stayed
                        </p>
                      </td>

                      {/* Spend */}
                      <td className="px-5 py-4 font-mono font-bold text-neutral-900">
                        ${totalSpend.toLocaleString()}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerDossier(c)}
                            className="p-1.5 text-neutral-400 hover:text-brand-700 hover:bg-brand-50 rounded-lg transition"
                            title="View Stay History & Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg transition"
                            title="Edit Profile"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id, `${c.firstName} ${c.lastName}`)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete Guest"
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

      {/* 6. MODAL: Register / Edit Guest */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                {editingCustomer ? "Edit Guest Profile" : "Register New Guest"}
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Enter guest identity, contact phone, and nationality for CRM tracking.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alexander"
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
                    placeholder="e.g. Wright"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="alexander@luxurytravel.com"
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
                  placeholder="+1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Country / Nationality
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500 font-medium text-neutral-800"
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Sri Lanka">Sri Lanka</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="Australia">Australia</option>
                  <option value="Canada">Canada</option>
                  <option value="Singapore">Singapore</option>
                  <option value="India">India</option>
                  <option value="International">International (Other)</option>
                </select>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingCustomer
                    ? "Save Changes"
                    : "Register Guest"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: Guest CRM Dossier & Stay History */}
      {selectedCustomerDossier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCustomerDossier(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Header */}
            <div className="flex items-start space-x-4 pb-4 border-b border-neutral-100">
              <div className="w-14 h-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                {selectedCustomerDossier.firstName?.[0]}
                {selectedCustomerDossier.lastName?.[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold text-neutral-900">
                    {selectedCustomerDossier.firstName} {selectedCustomerDossier.lastName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                      getTier(selectedCustomerDossier.bookings.length).badge
                    }`}
                  >
                    {getTier(selectedCustomerDossier.bookings.length).label}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                  {selectedCustomerDossier.email}
                </p>
                {selectedCustomerDossier.phoneNumber && (
                  <p className="text-xs text-neutral-500 font-mono">
                    {selectedCustomerDossier.phoneNumber}
                  </p>
                )}
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-2.5 py-4">
              <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 text-center">
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Total Stays</p>
                <p className="text-lg font-bold text-neutral-900 font-mono mt-0.5">
                  {selectedCustomerDossier.bookings.length}
                </p>
              </div>

              <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 text-center">
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Nights</p>
                <p className="text-lg font-bold text-neutral-900 font-mono mt-0.5">
                  {selectedCustomerDossier.bookings.reduce(
                    (sum, b) => sum + (b.totalNights || 1),
                    0
                  )}
                </p>
              </div>

              <div className="bg-brand-50 p-3 rounded-xl border border-brand-200/80 text-center">
                <p className="text-[10px] text-brand-700 font-bold uppercase">Lifetime Spend</p>
                <p className="text-lg font-bold text-brand-800 font-mono mt-0.5">
                  $
                  {selectedCustomerDossier.bookings
                    .filter((b) => b.status !== "CANCELLED")
                    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)
                    .toLocaleString()}
                </p>
              </div>
            </div>

            {/* Reservation History List */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-bold text-neutral-900">
                Reservation & Stay History ({selectedCustomerDossier.bookings.length})
              </h4>

              {selectedCustomerDossier.bookings.length === 0 ? (
                <p className="text-xs text-neutral-400 italic py-4 text-center bg-neutral-50 rounded-xl">
                  No previous reservations recorded for this guest profile yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedCustomerDossier.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 transition flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-brand-700">
                            {b.bookingNumber}
                          </span>
                          <span className="bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded text-[10px] font-mono">
                            Room #{b.room?.roomNumber || "TBD"}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          {new Date(b.checkInDate).toLocaleDateString()} →{" "}
                          {new Date(b.checkOutDate).toLocaleDateString()} ({b.totalNights} Nights)
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-bold font-mono text-neutral-900">
                          ${Number(b.totalAmount).toLocaleString()}
                        </p>
                        <span className="text-[10px] uppercase font-bold text-neutral-500">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Close */}
            <div className="pt-5 border-t border-neutral-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCustomerDossier(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
