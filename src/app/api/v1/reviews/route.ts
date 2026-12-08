import { NextRequest } from "next/server";
import { db } from "@/lib/db/client";
import { createReviewSchema } from "@/validations/review.schema";
import { sendSuccess, sendError } from "@/utils/api-response";
import { getCurrentUserSession } from "@/lib/auth/session";
import { BookingStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const roomId = req.nextUrl.searchParams.get("roomId");
    const roomTypeId = req.nextUrl.searchParams.get("roomTypeId");

    const whereClause: any = {
      isApproved: true,
    };

    if (roomId) {
      whereClause.booking = { roomId };
    } else if (roomTypeId) {
      whereClause.booking = {
        room: {
          roomTypeId,
        },
      };
    }

    const reviews = await db.review.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            avatarUrl: true,
            country: true,
          },
        },
        booking: {
          select: {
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
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedReviews = reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      user: {
        firstName: r.user.firstName,
        lastNameInitial: r.user.lastName ? `${r.user.lastName[0]}.` : "",
        avatarUrl: r.user.avatarUrl,
        country: r.user.country,
      },
      roomTypeName: r.booking.room.roomType?.name || "Luxury Suite",
    }));

    return sendSuccess(formattedReviews, "Reviews retrieved successfully");
  } catch (error: any) {
    console.error("Error in public reviews GET:", error);
    return sendError(error.message || "Failed to retrieve reviews", 400);
  }
}

// POST /api/v1/reviews — a signed-in guest reviews one of their completed stays.
// Reviews stay hidden until a hotel admin approves them.
export async function POST(req: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) return sendError("Please sign in to write a review", 401);

  try {
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return sendError(parsed.error.errors[0]?.message || "Invalid review", 400);
    }
    const data = parsed.data;

    const booking = await db.booking.findUnique({
      where: { id: data.bookingId },
      include: { review: true },
    });

    if (!booking || booking.userId !== session.userId) {
      return sendError("Booking not found", 404);
    }
    if (booking.status !== BookingStatus.CHECKED_OUT) {
      return sendError("You can review your stay after you have checked out.", 409);
    }
    if (booking.review) {
      return sendError("You have already reviewed this stay.", 409);
    }

    const review = await db.review.create({
      data: {
        bookingId: booking.id,
        userId: session.userId,
        rating: data.rating,
        title: data.title?.trim() || null,
        comment: data.comment.trim(),
        isApproved: false, // requires admin approval before it is shown publicly
      },
    });

    return sendSuccess(
      { id: review.id, rating: review.rating, isApproved: review.isApproved },
      "Thank you! Your review will appear on the website once the hotel approves it.",
      201
    );
  } catch (error: any) {
    console.error("Error submitting review:", error);
    return sendError("Failed to submit review", 500);
  }
}
