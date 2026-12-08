import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { sendSuccess, sendError } from "@/utils/api-response";

// GET all reviews with related user, booking, room, and roomType
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // "approved" | "pending" | "all"
    const rating = searchParams.get("rating");

    const whereClause: any = {};

    if (status === "approved") {
      whereClause.isApproved = true;
    } else if (status === "pending") {
      whereClause.isApproved = false;
    }

    if (rating && !isNaN(Number(rating))) {
      whereClause.rating = Number(rating);
    }

    const reviews = await db.review.findMany({
      where: whereClause,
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
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedReviews = reviews.map((r) => ({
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
        roomNumber: r.booking.room.roomNumber,
        roomTypeName: r.booking.room.roomType?.name || "Luxury Suite",
        totalAmount: Number(r.booking.totalAmount),
        currency: r.booking.currency,
      },
    }));

    return sendSuccess(formattedReviews, "Reviews fetched successfully");
  } catch (error: any) {
    console.error("Error fetching reviews in admin API:", error);
    return sendError(error.message || "Failed to fetch reviews", 500);
  }
}

// POST create a verified review (manually recorded by front-desk/admin or back-office)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, rating, title, comment, isApproved = true } = body;

    if (!bookingId) {
      return sendError("Booking ID is required", 400);
    }

    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return sendError("Rating must be an integer between 1 and 5", 400);
    }

    if (!comment || comment.trim().length < 5) {
      return sendError("Review comment must be at least 5 characters", 400);
    }

    // Check if booking exists
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        review: true,
        room: {
          include: {
            roomType: true,
          },
        },
      },
    });

    if (!booking) {
      return sendError("Selected booking does not exist", 404);
    }

    if (booking.review) {
      return sendError(
        `This booking (${booking.bookingNumber}) already has an existing review`,
        400
      );
    }

    const newReview = await db.review.create({
      data: {
        userId: booking.userId,
        bookingId: booking.id,
        rating: numRating,
        title: title ? title.trim() : null,
        comment: comment.trim(),
        isApproved: Boolean(isApproved),
      },
      include: {
        user: true,
        booking: {
          include: {
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
    });

    const formattedReview = {
      id: newReview.id,
      rating: newReview.rating,
      title: newReview.title,
      comment: newReview.comment,
      isApproved: newReview.isApproved,
      createdAt: newReview.createdAt.toISOString(),
      updatedAt: newReview.updatedAt.toISOString(),
      user: {
        id: newReview.user.id,
        name: `${newReview.user.firstName} ${newReview.user.lastName}`.trim(),
        email: newReview.user.email,
        avatarUrl: newReview.user.avatarUrl,
        country: newReview.user.country,
      },
      booking: {
        id: newReview.booking.id,
        bookingNumber: newReview.booking.bookingNumber,
        checkInDate: newReview.booking.checkInDate.toISOString(),
        checkOutDate: newReview.booking.checkOutDate.toISOString(),
        roomNumber: newReview.booking.room.roomNumber,
        roomTypeName: newReview.booking.room.roomType?.name || "Luxury Suite",
        totalAmount: Number(newReview.booking.totalAmount),
        currency: newReview.booking.currency,
      },
    };

    return sendSuccess(formattedReview, "Review created successfully", 201);
  } catch (error: any) {
    console.error("Error creating review:", error);
    return sendError(error.message || "Failed to create review", 500);
  }
}

// PATCH toggle review approval status (publish / unpublish)
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { reviewId, isApproved } = body;

    if (!reviewId) {
      return sendError("Review ID is required", 400);
    }

    if (typeof isApproved !== "boolean") {
      return sendError("isApproved boolean is required", 400);
    }

    const updatedReview = await db.review.update({
      where: { id: reviewId },
      data: { isApproved },
      include: {
        user: true,
        booking: {
          include: {
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
    });

    const formattedReview = {
      id: updatedReview.id,
      rating: updatedReview.rating,
      title: updatedReview.title,
      comment: updatedReview.comment,
      isApproved: updatedReview.isApproved,
      createdAt: updatedReview.createdAt.toISOString(),
      updatedAt: updatedReview.updatedAt.toISOString(),
      user: {
        id: updatedReview.user.id,
        name: `${updatedReview.user.firstName} ${updatedReview.user.lastName}`.trim(),
        email: updatedReview.user.email,
        avatarUrl: updatedReview.user.avatarUrl,
        country: updatedReview.user.country,
      },
      booking: {
        id: updatedReview.booking.id,
        bookingNumber: updatedReview.booking.bookingNumber,
        checkInDate: updatedReview.booking.checkInDate.toISOString(),
        checkOutDate: updatedReview.booking.checkOutDate.toISOString(),
        roomNumber: updatedReview.booking.room.roomNumber,
        roomTypeName: updatedReview.booking.room.roomType?.name || "Luxury Suite",
        totalAmount: Number(updatedReview.booking.totalAmount),
        currency: updatedReview.booking.currency,
      },
    };

    const statusText = isApproved ? "approved and published" : "unpublished and hidden";
    return sendSuccess(formattedReview, `Review successfully ${statusText}`);
  } catch (error: any) {
    console.error("Error updating review moderation status:", error);
    return sendError(error.message || "Failed to update review", 500);
  }
}

// DELETE remove a review
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const reviewId = searchParams.get("id");

    if (!reviewId) {
      return sendError("Review ID is required", 400);
    }

    const review = await db.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return sendError("Review not found", 404);
    }

    await db.review.delete({
      where: { id: reviewId },
    });

    return sendSuccess({ id: reviewId }, "Review deleted successfully");
  } catch (error: any) {
    console.error("Error deleting review:", error);
    return sendError(error.message || "Failed to delete review", 500);
  }
}
