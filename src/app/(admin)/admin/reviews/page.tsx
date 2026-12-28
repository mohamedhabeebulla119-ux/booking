import React from "react";
import { db } from "@/lib/db/client";
import {
  ReviewsManagement,
  ReviewItem,
  EligibleBookingOption,
} from "@/features/admin/reviews/reviews-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Guest Reviews & Experience Moderation | HotellBos PMS",
  description:
    "Curate verified guest testimonials, moderate star ratings, and publish authentic feedback to hotellbos.com.",
};

export default async function AdminReviewsPage() {
  let reviews: any[] = [];
  let bookings: any[] = [];

  try {
    [reviews, bookings] = await Promise.all([
      db.review.findMany({
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
              country: true,
            },
          },
          booking: {
            select: {
              id: true,
              bookingNumber: true,
              checkInDate: true,
              checkOutDate: true,
              totalAmount: true,
              currency: true,
              room: {
                select: {
                  id: true,
                  roomNumber: true,
                  roomType: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.booking.findMany({
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          review: {
            select: {
              id: true,
            },
          },
          room: {
            select: {
              roomNumber: true,
              roomType: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch (error) {
    console.error("Error fetching reviews in AdminReviewsPage:", error);
  }

  const serializedReviews: ReviewItem[] = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    isApproved: r.isApproved,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    user: {
      id: r.user.id,
      name: `${r.user.firstName} ${r.user.lastName}`.trim(),
      email: r.user.email,
      avatarUrl: r.user.avatarUrl,
      country: r.user.country,
    },
    booking: {
      id: r.booking.id,
      bookingNumber: r.booking.bookingNumber,
      checkInDate: r.booking.checkInDate.toISOString(),
      checkOutDate: r.booking.checkOutDate.toISOString(),
      roomNumber: r.booking.room?.roomNumber || "N/A",
      roomTypeName: r.booking.room?.roomType?.name || "Luxury Suite",
      totalAmount: Number(r.booking.totalAmount),
      currency: r.booking.currency,
    },
  }));

  const eligibleBookings: EligibleBookingOption[] = bookings.map((b) => ({
    id: b.id,
    bookingNumber: b.bookingNumber,
    guestName: `${b.user?.firstName || "Guest"} ${b.user?.lastName || ""}`.trim(),
    guestEmail: b.user?.email || "",
    roomNumber: b.room?.roomNumber || "N/A",
    roomTypeName: b.room?.roomType?.name || "Luxury Suite",
    checkInDate: b.checkInDate.toISOString(),
    checkOutDate: b.checkOutDate.toISOString(),
    hasReview: Boolean(b.review),
  }));

  return (
    <ReviewsManagement
      initialReviews={serializedReviews}
      eligibleBookings={eligibleBookings}
    />
  );
}
