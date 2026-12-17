import { publicUserFields } from "@/lib/auth/public-user";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { PaymentStatus } from "@prisma/client";

// GET /api/v1/admin/payments
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status as PaymentStatus;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { transactionId: { contains: q, mode: "insensitive" } },
        { gateway: { contains: q, mode: "insensitive" } },
        { paymentMethod: { contains: q, mode: "insensitive" } },
        { booking: { bookingNumber: { contains: q, mode: "insensitive" } } },
        { booking: { user: { firstName: { contains: q, mode: "insensitive" } } } },
        { booking: { user: { lastName: { contains: q, mode: "insensitive" } } } },
        { booking: { user: { email: { contains: q, mode: "insensitive" } } } },
      ];
    }

    const payments = await db.payment.findMany({
      where,
      include: {
        booking: {
          include: {
            user: { select: publicUserFields },
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: payments,
    });
  } catch (error: any) {
    console.error("Error fetching payments:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch payment records" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/payments (Record Offline Payment)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, amount, gateway, paymentMethod, referenceNote } = body;

    if (!bookingId || !amount || !gateway) {
      return NextResponse.json(
        { success: false, error: "Booking ID, amount, and payment gateway are required" },
        { status: 400 }
      );
    }

    // Verify booking
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Associated booking not found" },
        { status: 404 }
      );
    }

    if (String(gateway).toLowerCase() === "payments.lk" ||
        await db.payment.findFirst({ where: { bookingId, gateway: "payments.lk" } })) {
      return NextResponse.json({ error: "Online payments are managed by Payments.lk." }, { status: 409 });
    }
    const uniqueTxn = `TXN-${gateway.toUpperCase()}-${Date.now().toString().slice(-6)}`;

    const payment = await db.payment.create({
      data: {
        bookingId,
        transactionId: uniqueTxn,
        gateway: gateway.toLowerCase(),
        paymentMethod: paymentMethod || gateway.toUpperCase(),
        amount: Number(amount),
        currency: booking.currency || "USD",
        status: PaymentStatus.COMPLETED,
        paidAt: new Date(),
        gatewayPayload: referenceNote ? { note: referenceNote } : undefined,
      },
      include: {
        booking: {
          include: {
            user: { select: publicUserFields },
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: payment,
        message: `Payment of $${payment.amount} recorded successfully under ${payment.transactionId}!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error recording payment:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to record payment" },
      { status: 500 }
    );
  }
}

// PATCH /api/v1/admin/payments (Process Refund or Status Update)
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { paymentId, status } = body;

    if (!paymentId || !status) {
      return NextResponse.json(
        { success: false, error: "Payment ID and status are required" },
        { status: 400 }
      );
    }

    if (await db.payment.findFirst({ where: { id: paymentId, gateway: "payments.lk" } })) {
      return NextResponse.json({ error: "Use the Payments.lk dashboard for refunds. The status will sync automatically." }, { status: 409 });
    }
    const updated = await db.payment.update({
      where: { id: paymentId },
      data: {
        status: status as PaymentStatus,
      },
      include: {
        booking: {
          include: {
            user: { select: publicUserFields },
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Transaction ${updated.transactionId} status updated to ${status}.`,
    });
  } catch (error: any) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update payment record" },
      { status: 500 }
    );
  }
}
