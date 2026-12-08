"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Star,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  MessageSquare,
  Calendar,
  BedDouble,
  User,
  ShieldCheck,
  TrendingUp,
  Award,
  Filter,
  Check,
  ExternalLink,
  Info,
  Clock,
} from "lucide-react";

export interface ReviewItem {
  id: string;
  rating: number;
  title?: string | null;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    country?: string | null;
  };
  booking: {
    id: string;
    bookingNumber: string;
    checkInDate: string;
    checkOutDate: string;
    roomNumber: string;
    roomTypeName: string;
    totalAmount: number;
    currency: string;
  };
}

export interface EligibleBookingOption {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  roomNumber: string;
  roomTypeName: string;
  checkInDate: string;
  checkOutDate: string;
  hasReview: boolean;
}

interface ReviewsManagementProps {
  initialReviews: ReviewItem[];
  eligibleBookings: EligibleBookingOption[];
}

export const ReviewsManagement: React.FC<ReviewsManagementProps> = ({
  initialReviews,
  eligibleBookings,
}) => {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "APPROVED">("ALL");
  const [ratingFilter, setRatingFilter] = useState<string>("ALL");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedReviewForFolio, setSelectedReviewForFolio] = useState<ReviewItem | null>(null);

  // Form State
  const availableBookings = useMemo(
    () => eligibleBookings.filter((b) => !b.hasReview),
    [eligibleBookings]
  );

  const [selectedBookingId, setSelectedBookingId] = useState(
    availableBookings[0]?.id || ""
  );
  const [formRating, setFormRating] = useState<number>(5);
  const [formHoverRating, setFormHoverRating] = useState<number | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formIsApproved, setFormIsApproved] = useState(true);

  // Loading & Alert states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Quick feedback timer
  const notifySuccess = (msg: string) => {
    setSuccessMessage(msg);
    setErrorMessage("");
    setTimeout(() => setSuccessMessage(""), 4500);
  };

  const notifyError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(""), 5000);
  };

  // KPI Metrics Calculation
  const totalReviewsCount = reviews.length;
  const approvedCount = reviews.filter((r) => r.isApproved).length;
  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  const averageRating = totalReviewsCount
    ? (
        reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviewsCount
      ).toFixed(1)
    : "0.0";

  const starDistribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const clamped = Math.min(Math.max(r.rating, 1), 5) as 1 | 2 | 3 | 4 | 5;
      counts[clamped] = (counts[clamped] || 0) + 1;
    });
    return counts;
  }, [reviews]);

  const rating5Percentage = totalReviewsCount
    ? Math.round((starDistribution[5] / totalReviewsCount) * 100)
    : 0;

  // Filtered Reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      // Status filter
      if (statusFilter === "APPROVED" && !review.isApproved) return false;
      if (statusFilter === "PENDING" && review.isApproved) return false;

      // Rating filter
      if (ratingFilter !== "ALL" && review.rating !== Number(ratingFilter)) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const guestName = review.user.name.toLowerCase();
        const bookingNum = review.booking.bookingNumber.toLowerCase();
        const roomType = review.booking.roomTypeName.toLowerCase();
        const title = (review.title || "").toLowerCase();
        const comment = review.comment.toLowerCase();

        return (
          guestName.includes(query) ||
          bookingNum.includes(query) ||
          roomType.includes(query) ||
          title.includes(query) ||
          comment.includes(query)
        );
      }

      return true;
    });
  }, [reviews, statusFilter, ratingFilter, searchQuery]);

  // Toggle Moderation (Approve / Unpublish)
  const handleToggleApproval = async (review: ReviewItem) => {
    const newStatus = !review.isApproved;
    setActionLoadingId(review.id);

    try {
      const res = await fetch("/api/v1/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewId: review.id,
          isApproved: newStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update review status");
      }

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, isApproved: newStatus } : r))
      );

      notifySuccess(
        newStatus
          ? `Review approved & published to hotellbos.com!`
          : `Review hidden from public website.`
      );
    } catch (err: any) {
      notifyError(err.message || "Failed to moderate review");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete Review
  const handleDeleteReview = async (review: ReviewItem) => {
    if (
      !window.confirm(
        `Are you sure you want to delete this review by ${review.user.name}? This cannot be undone.`
      )
    ) {
      return;
    }

    setActionLoadingId(review.id);
    try {
      const res = await fetch(`/api/v1/admin/reviews?id=${review.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete review");
      }

      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      notifySuccess("Review removed from database");
    } catch (err: any) {
      notifyError(err.message || "Failed to delete review");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Submit New Verified Review
  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) {
      notifyError("Please select a verified guest booking.");
      return;
    }
    if (!formComment.trim() || formComment.trim().length < 5) {
      notifyError("Please provide at least 5 characters of feedback.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/v1/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBookingId,
          rating: formRating,
          title: formTitle,
          comment: formComment,
          isApproved: formIsApproved,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create review");
      }

      const newReview: ReviewItem = data.data;
      setReviews((prev) => [newReview, ...prev]);

      // Reset modal
      setIsAddModalOpen(false);
      setFormTitle("");
      setFormComment("");
      setFormRating(5);
      notifySuccess(
        formIsApproved
          ? "Verified guest review added and published live!"
          : "Verified guest review recorded in pending queue."
      );
    } catch (err: any) {
      notifyError(err.message || "Failed to create review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingDescriptions: Record<number, string> = {
    5: "5 Stars - Exceptional & Flawless Luxury",
    4: "4 Stars - Very Good Experience",
    3: "3 Stars - Average Stay",
    2: "2 Stars - Disappointing Aspects",
    1: "1 Star - Unsatisfactory",
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Alert / Toast */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl flex items-center justify-between text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="hover:text-neutral-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl flex items-center justify-between text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage("")}
            className="hover:text-neutral-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
              <Star className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 tracking-wide">
                Guest Reviews & Experience Moderation
              </h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                Curate verified guest testimonials, moderate star ratings, and publish authentic feedback to hotellbos.com
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Verified Review</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Average Rating */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-600/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Overall Score
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-neutral-900">
              {averageRating}
            </span>
            <span className="text-xs text-neutral-500 font-medium">/ 5.0</span>
          </div>
          <div className="flex items-center space-x-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  Number(averageRating) >= star
                    ? "text-amber-700 fill-amber-400"
                    : Number(averageRating) >= star - 0.5
                    ? "text-amber-700 fill-amber-400/50"
                    : "text-neutral-700"
                }`}
              />
            ))}
            <span className="text-[10px] text-neutral-500 ml-1 font-semibold">
              Based on {totalReviewsCount} reviews
            </span>
          </div>
        </div>

        {/* Total Reviews */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Total Feedbacks
            </span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-neutral-900">
            {totalReviewsCount}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2 flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
            <span>100% verified guests</span>
          </p>
        </div>

        {/* Published & Live */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Published Live
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-3xl font-bold text-emerald-700">
              {approvedCount}
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-[10px] text-neutral-500 mt-2 font-medium">
            Active on hotellbos.com website
          </p>
        </div>

        {/* Pending Moderation */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Pending Review
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-amber-700">
            {pendingCount}
          </div>
          <p className="text-[10px] text-neutral-500 mt-2 font-medium">
            {pendingCount > 0 ? "Awaiting admin moderation" : "All reviews reviewed"}
          </p>
        </div>

        {/* 5-Star Excellence % */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm relative overflow-hidden group hover:border-brand-600/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              5-Star Satisfaction
            </span>
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-neutral-900">
            {rating5Percentage}%
          </div>
          <p className="text-[10px] text-neutral-500 mt-2 flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5 text-brand-600" />
            <span>{starDistribution[5]} top-tier ratings</span>
          </p>
        </div>
      </div>

      {/* Star Distribution Bar Card */}
      {totalReviewsCount > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="text-center px-4 py-2 border-r border-neutral-200">
              <div className="text-3xl font-bold text-amber-700">
                {averageRating}
              </div>
              <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-wide mt-1">
                Average Score
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-neutral-900 flex items-center space-x-2">
                <span>Guest Rating Distribution</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-50 text-neutral-500 font-mono">
                  {totalReviewsCount} total
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Moderation policy requires valid booking folio before publishing to public site
              </p>
            </div>
          </div>

          <div className="w-full md:w-96 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = starDistribution[star as 1 | 2 | 3 | 4 | 5] || 0;
              const pct = totalReviewsCount
                ? Math.round((count / totalReviewsCount) * 100)
                : 0;
              return (
                <div key={star} className="flex items-center space-x-2 text-xs">
                  <span className="w-7 text-right font-bold text-neutral-600 flex items-center justify-end space-x-1">
                    <span>{star}</span>
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-700" />
                  </span>
                  <div className="flex-1 h-2 bg-neutral-50 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        star >= 4
                          ? "bg-brand-50"
                          : star === 3
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-[10px] font-mono text-neutral-500 text-right">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1 p-1 bg-neutral-50 rounded-xl border border-neutral-200 self-start">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === "ALL"
                ? "bg-brand-600 text-white shadow"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            All Reviews ({totalReviewsCount})
          </button>
          <button
            onClick={() => setStatusFilter("PENDING")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
              statusFilter === "PENDING"
                ? "bg-amber-500 text-black shadow font-bold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <span>Pending Moderation</span>
            {pendingCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-black/20 text-[10px] flex items-center justify-center font-mono">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setStatusFilter("APPROVED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === "APPROVED"
                ? "bg-emerald-600 text-white shadow"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Published & Live ({approvedCount})
          </button>
        </div>

        {/* Right Search & Rating Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Star Filter Dropdown */}
          <div className="relative">
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="w-full sm:w-auto appearance-none bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 pr-8 text-xs font-bold text-neutral-800 focus:outline-none focus:border-brand-600 transition-colors"
            >
              <option value="ALL" className="bg-white text-neutral-900">
                All Star Ratings
              </option>
              <option value="5" className="bg-white text-neutral-900">
                5 Stars ★★★★★
              </option>
              <option value="4" className="bg-white text-neutral-900">
                4 Stars ★★★★☆
              </option>
              <option value="3" className="bg-white text-neutral-900">
                3 Stars ★★★☆☆
              </option>
              <option value="2" className="bg-white text-neutral-900">
                2 Stars ★★☆☆☆
              </option>
              <option value="1" className="bg-white text-neutral-900">
                1 Star ★☆☆☆☆
              </option>
            </select>
            <Filter className="w-3.5 h-3.5 text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guest, booking, room..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-8 pr-3 py-2 text-xs text-neutral-900 placeholder-neutral-500 focus:outline-none focus:border-brand-600 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-900"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews List & Cards */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-neutral-200 text-center shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-center text-neutral-500 mb-4">
            <Star className="w-8 h-8 text-neutral-500" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 mb-1">
            {searchQuery || statusFilter !== "ALL" || ratingFilter !== "ALL"
              ? "No matching reviews found"
              : "No Guest Reviews Recorded Yet"}
          </h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto mb-6">
            {searchQuery || statusFilter !== "ALL" || ratingFilter !== "ALL"
              ? "Try adjusting your search terms or star rating filters to view other customer feedback."
              : "HotellBos operates with authentic guest verification. When guests check out, their verified reviews will appear here for staff moderation."}
          </p>

          <button
            onClick={() => {
              if (availableBookings.length === 0 && eligibleBookings.length === 0) {
                notifyError(
                  "No guest reservations found. First create a room booking to write a verified review."
                );
                return;
              }
              setIsAddModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold hover:shadow-md transition-all flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Record First Verified Review</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const isLoading = actionLoadingId === review.id;
            return (
              <div
                key={review.id}
                className={`bg-white rounded-2xl p-5 border transition-all duration-200 shadow-sm relative overflow-hidden group ${
                  review.isApproved
                    ? "border-neutral-200 hover:border-brand-600/30"
                    : "border-amber-200 bg-white"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Guest Details, Rating & Feedback */}
                  <div className="flex-1 space-y-3">
                    {/* Top Row: User Avatar, Name, Room & Status Badge */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shadow">
                        {review.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase()}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-neutral-900">
                            {review.user.name}
                          </span>
                          {review.user.country && (
                            <span className="text-[10px] text-neutral-500 font-medium">
                              ({review.user.country})
                            </span>
                          )}
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 flex items-center space-x-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verified Stay</span>
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {review.user.email}
                        </span>
                      </div>

                      {/* Room & Booking tag */}
                      <div className="ml-auto flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedReviewForFolio(review)}
                          className="px-2.5 py-1 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[10px] font-mono text-brand-600 border border-neutral-200 transition-colors flex items-center space-x-1"
                          title="View verified booking details"
                        >
                          <BedDouble className="w-3 h-3" />
                          <span>
                            {review.booking.roomTypeName} • Room{" "}
                            {review.booking.roomNumber}
                          </span>
                        </button>

                        {/* Status Badge */}
                        {review.isApproved ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Live on Web</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold flex items-center space-x-1 animate-pulse">
                            <Clock className="w-3 h-3" />
                            <span>Pending Moderation</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Star Rating & Title */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                review.rating >= star
                                  ? "text-amber-700 fill-amber-400"
                                  : "text-neutral-700"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-amber-700">
                          {review.rating}.0
                        </span>

                        {review.title && (
                          <span className="text-xs font-bold text-neutral-900 pl-2 border-l border-neutral-200">
                            &ldquo;{review.title}&rdquo;
                          </span>
                        )}
                      </div>

                      {/* Comment body */}
                      <p className="text-xs text-neutral-600 leading-relaxed font-normal bg-white/[0.02] p-3 rounded-xl border border-neutral-200">
                        {review.comment}
                      </p>
                    </div>

                    {/* Timestamp & Meta */}
                    <div className="flex items-center space-x-3 text-[10px] text-neutral-500">
                      <span>
                        Stay:{" "}
                        {new Date(review.booking.checkInDate).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" }
                        )}{" "}
                        –{" "}
                        {new Date(review.booking.checkOutDate).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" }
                        )}
                      </span>
                      <span>•</span>
                      <span>
                        Submitted:{" "}
                        {new Date(review.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span>•</span>
                      <span className="font-mono">
                        Booking #{review.booking.bookingNumber}
                      </span>
                    </div>
                  </div>

                  {/* Right: Moderation Actions */}
                  <div className="lg:w-44 shrink-0 flex lg:flex-col items-center lg:items-stretch justify-end gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-neutral-200">
                    {review.isApproved ? (
                      <button
                        onClick={() => handleToggleApproval(review)}
                        disabled={isLoading}
                        className="flex-1 lg:flex-none px-3 py-2 rounded-xl bg-neutral-50 hover:bg-amber-50 text-neutral-600 hover:text-amber-700 border border-neutral-200 hover:border-amber-200 text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                        title="Hide review from hotellbos.com website"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide Review</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleToggleApproval(review)}
                        disabled={isLoading}
                        className="flex-1 lg:flex-none px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-1.5"
                        title="Approve and publish to public website"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Publish Live</span>
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedReviewForFolio(review)}
                      className="flex-1 lg:flex-none px-3 py-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 border border-neutral-200 text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Info className="w-3.5 h-3.5 text-brand-600" />
                      <span>Folio Details</span>
                    </button>

                    <button
                      onClick={() => handleDeleteReview(review)}
                      disabled={isLoading}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-50 text-red-700 border border-red-200 text-xs transition-all flex items-center justify-center"
                      title="Permanently delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Add Verified Review */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-in fade-in duration-200">
          <div className="bg-white border border-neutral-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-sm animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-brand-600/20 text-brand-600 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-brand-600" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">
                    Record Verified Guest Review
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    Add customer feedback from front-desk surveys or verified folio stay
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-50 text-neutral-500 hover:text-neutral-900 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateReview} className="p-6 space-y-5">
              {/* Select Booking */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-600 flex items-center justify-between">
                  <span>Select Verified Guest Booking</span>
                  <span className="text-[10px] text-neutral-500 font-normal">
                    {availableBookings.length} eligible bookings without review
                  </span>
                </label>

                {availableBookings.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                    <div className="flex items-center space-x-2 text-amber-700 font-bold text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>No unreviewed guest reservations found</span>
                    </div>
                    <p className="text-[11px] text-neutral-600 leading-relaxed">
                      HotellBos authentic guest reviews require a verified stay folio. Please register a walk-in booking first at the front desk.
                    </p>
                    <div className="pt-1">
                      <Link
                        href="/admin/bookings"
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Go to Front Desk Bookings</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <select
                    value={selectedBookingId}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-brand-600 transition-colors"
                    required
                  >
                    {availableBookings.map((b) => (
                      <option
                        key={b.id}
                        value={b.id}
                        className="bg-white text-neutral-900"
                      >
                        {b.bookingNumber} • {b.guestName} ({b.roomTypeName} Room{" "}
                        {b.roomNumber})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Star Rating Picker */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-600">
                  Rating Score:{" "}
                  <span className="text-amber-700 font-semibold">
                    {ratingDescriptions[formHoverRating || formRating]}
                  </span>
                </label>
                <div className="flex items-center space-x-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = (formHoverRating || formRating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormRating(star)}
                        onMouseEnter={() => setFormHoverRating(star)}
                        onMouseLeave={() => setFormHoverRating(null)}
                        className="p-1 focus:outline-none transition-transform hover:scale-125"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            isFilled
                              ? "text-amber-700 fill-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                              : "text-neutral-600 hover:text-neutral-500"
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-lg font-bold text-neutral-900 ml-2">
                    {formHoverRating || formRating}.0
                  </span>
                </div>
              </div>

              {/* Review Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-600">
                  Headline / Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Unbelievable ocean sunset & exceptional concierge service"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs text-neutral-900 placeholder-neutral-500 focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>

              {/* Review Comment */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-600 flex items-center justify-between">
                  <span>Guest Review Comments</span>
                  <span className="text-[10px] text-neutral-500">
                    {formComment.length} chars (min 5)
                  </span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Detail the guest's authentic experience, room comfort, amenities, and hotel service..."
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-neutral-900 placeholder-neutral-500 focus:outline-none focus:border-brand-600 transition-colors leading-relaxed"
                  required
                />
              </div>

              {/* Publish Toggle */}
              <div className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-neutral-900 flex items-center space-x-1.5">
                    <Eye className="w-3.5 h-3.5 text-brand-600" />
                    <span>Publish Immediately to hotellbos.com</span>
                  </div>
                  <p className="text-[10px] text-neutral-500 mt-0.5">
                    When enabled, this review will be displayed immediately to prospective bookers.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsApproved}
                    onChange={(e) => setFormIsApproved(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                </label>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || availableBookings.length === 0}
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Saving Review..." : "Record Verified Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Booking Folio Details Modal */}
      {selectedReviewForFolio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-in fade-in duration-200">
          <div className="bg-white border border-neutral-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-sm animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">
                    Verified Stay Audit Folio
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    Booking #{selectedReviewForFolio.booking.bookingNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReviewForFolio(null)}
                className="w-8 h-8 rounded-full bg-neutral-50 text-neutral-500 hover:text-neutral-900 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {/* Guest Card */}
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 space-y-2">
                <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                  Guest Information
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-bold text-neutral-900 text-sm">
                    {selectedReviewForFolio.user.name}
                  </div>
                  <div className="text-brand-600 font-mono">
                    {selectedReviewForFolio.user.country || "International Guest"}
                  </div>
                </div>
                <div className="text-neutral-500 font-mono">
                  {selectedReviewForFolio.user.email}
                </div>
              </div>

              {/* Room & Stay Details */}
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 space-y-3">
                <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                  Room & Reservation
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-neutral-500 text-[10px]">Room Type</span>
                    <p className="font-bold text-neutral-900 mt-0.5">
                      {selectedReviewForFolio.booking.roomTypeName}
                    </p>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px]">Physical Room</span>
                    <p className="font-bold text-emerald-700 mt-0.5">
                      Room #{selectedReviewForFolio.booking.roomNumber}
                    </p>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px]">Check-In Date</span>
                    <p className="font-medium text-neutral-800 mt-0.5">
                      {new Date(
                        selectedReviewForFolio.booking.checkInDate
                      ).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px]">Check-Out Date</span>
                    <p className="font-medium text-neutral-800 mt-0.5">
                      {new Date(
                        selectedReviewForFolio.booking.checkOutDate
                      ).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-200 flex justify-between items-center">
                  <span className="text-neutral-500">Total Settled Amount</span>
                  <span className="font-bold text-neutral-900 text-sm">
                    {selectedReviewForFolio.booking.currency}{" "}
                    {selectedReviewForFolio.booking.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Status and moderation reminder */}
              <div className="p-3.5 rounded-2xl bg-brand-600/10 border border-brand-600/20 flex items-start space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-neutral-600 leading-relaxed">
                  This review is permanently linked to verified Booking ID{" "}
                  <code className="text-brand-600 font-mono">
                    {selectedReviewForFolio.booking.bookingNumber}
                  </code>
                  . Only genuine guests who have registered bookings can write reviews on HotellBos.
                </p>
              </div>

              {/* Close Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedReviewForFolio(null)}
                  className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-100 text-neutral-900 font-bold transition-colors"
                >
                  Close Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
