import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { WriteReviewForm } from "@/features/reviews/components/write-review-form";
import { formatStayDate } from "@/features/bookings/components/booking-format";

export const dynamic = "force-dynamic";

export default async function CustomerReviewsPage() {
  const session = await getCurrentUserSession();
  if (!session) redirect("/login?redirect=/reviews");

  const stays = await db.booking.findMany({
    where: { userId: session.userId, status: "CHECKED_OUT" },
    include: { room: { include: { roomType: true } }, review: true },
    orderBy: { checkOutDate: "desc" },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">My Reviews &amp; Ratings</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Share your feedback on completed stays. Reviews appear on our website after the hotel approves them.
        </p>
      </div>

      {stays.length === 0 && (
        <Card>
          <p className="text-sm text-neutral-600">
            You can write a review after you have checked out from a stay.{" "}
            <Link href="/bookings" className="text-brand-600 hover:underline">
              View my bookings
            </Link>
          </p>
        </Card>
      )}

      {stays.map((stay) => (
        <Card key={stay.id}>
          <div className="flex justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-neutral-800">{stay.room.roomType.name}</h3>
              <span className="text-xs text-neutral-400">
                {formatStayDate(stay.checkInDate.toISOString().slice(0, 10))} –{" "}
                {formatStayDate(stay.checkOutDate.toISOString().slice(0, 10))} · {stay.bookingNumber}
              </span>
            </div>
            {stay.review && (
              <Badge variant={stay.review.isApproved ? "success" : "warning"}>
                {stay.review.isApproved ? "Published" : "Waiting for approval"}
              </Badge>
            )}
          </div>

          {stay.review ? (
            <div className="mt-3">
              <p className="text-sm text-amber-500">
                {"★".repeat(stay.review.rating)}
                <span className="text-neutral-300">{"★".repeat(5 - stay.review.rating)}</span>
              </p>
              {stay.review.title && <p className="font-medium text-neutral-800 mt-1">{stay.review.title}</p>}
              <p className="text-sm text-neutral-600 mt-1">&ldquo;{stay.review.comment}&rdquo;</p>
            </div>
          ) : (
            <WriteReviewForm bookingId={stay.id} />
          )}
        </Card>
      ))}
    </div>
  );
}
