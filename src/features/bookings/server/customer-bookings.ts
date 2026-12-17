import { BookingStatus, PaymentStatus } from "@prisma/client";
import { db } from "@/lib/db/client";
import { GUEST_CANCELLATION_HOURS } from "@/config/hotel-settings";
import { sendBookingStatusEmail } from "@/lib/email/booking-emails";

export interface CustomerBookingView {
  id: string;
  bookingNumber: string;
  roomTypeName: string;
  roomTypeSlug: string;
  roomNumber: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  totalNights: number;
  adults: number;
  children: number;
  currency: string;
  subTotal: number;
  taxAmount: number;
  serviceCharge: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus | null;
  paymentMethod: string | null;
  specialRequests: string | null;
  createdAt: string;
  canCancel: boolean;
}

export class CustomerBookingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const CANCELLABLE: BookingStatus[] = [BookingStatus.PENDING, BookingStatus.CONFIRMED];

export function isWithinCancellationWindow(createdAt: Date): boolean {
  const ageMs = Date.now() - createdAt.getTime();
  return ageMs >= 0 && ageMs < GUEST_CANCELLATION_HOURS * 3_600_000;
}

function toView(b: any): CustomerBookingView {
  const payment = b.payments?.[0] ?? null;
  return {
    id: b.id,
    bookingNumber: b.bookingNumber,
    roomTypeName: b.room.roomType.name,
    roomTypeSlug: b.room.roomType.slug,
    roomNumber: b.room.roomNumber,
    checkInDate: b.checkInDate.toISOString().slice(0, 10),
    checkOutDate: b.checkOutDate.toISOString().slice(0, 10),
    totalNights: b.totalNights,
    adults: b.adults,
    children: b.children,
    currency: b.currency,
    subTotal: Number(b.subTotal),
    taxAmount: Number(b.taxAmount),
    serviceCharge: Number(b.serviceCharge),
    totalAmount: Number(b.totalAmount),
    status: b.status,
    paymentStatus: payment?.status ?? null,
    paymentMethod: payment?.paymentMethod ?? null,
    specialRequests: b.specialRequests,
    createdAt: b.createdAt.toISOString(),
    canCancel: !(payment?.gateway === "payments.lk" && b.status === "PENDING") && CANCELLABLE.includes(b.status) && isWithinCancellationWindow(b.createdAt),
  };
}

const include = {
  room: { include: { roomType: true } },
  payments: { orderBy: { createdAt: "desc" as const } },
};

export async function getCustomerBookings(userId: string): Promise<CustomerBookingView[]> {
  const rows = await db.booking.findMany({
    where: { userId },
    include,
    orderBy: { checkInDate: "desc" },
  });
  return rows.map(toView);
}

/** Finds one booking by id or booking number, only if it belongs to the user. */
export async function getCustomerBooking(userId: string, idOrNumber: string): Promise<CustomerBookingView | null> {
  const row = await db.booking.findFirst({
    where: { userId, OR: [{ id: idOrNumber }, { bookingNumber: idOrNumber }] },
    include,
  });
  return row ? toView(row) : null;
}

/**
 * Cancels a guest booking.
 * - With a signed-in guest: only their own booking (by id or booking number).
 * - Without sign-in (link from the booking email): only by the booking's secret id.
 */
export async function cancelCustomerBooking(userId: string | null, idOrNumber: string, reason?: string) {
  const booking = userId
    ? await db.booking.findFirst({ where: { userId, OR: [{ id: idOrNumber }, { bookingNumber: idOrNumber }] } })
    : /^[0-9a-f-]{36}$/i.test(idOrNumber)
    ? await db.booking.findUnique({ where: { id: idOrNumber } })
    : null;
  if (!booking) throw new CustomerBookingError("Booking not found", 404);
  if (booking.status === "PENDING" && await db.payment.findFirst({ where: { bookingId: booking.id, gateway: "payments.lk" } })) throw new CustomerBookingError("Wait for payment verification or checkout expiry.", 409);
  if (!CANCELLABLE.includes(booking.status)) {
    throw new CustomerBookingError(`A ${booking.status.toLowerCase().replace("_", " ")} booking cannot be cancelled.`, 409);
  }
  if (!isWithinCancellationWindow(booking.createdAt)) {
    throw new CustomerBookingError(
      "Online cancellation is available within 24 hours of booking. Please contact the front desk.",
      409
    );
  }

  const updated = await db.booking.update({
    where: { id: booking.id, status: { in: CANCELLABLE } },
    data: {
      status: BookingStatus.CANCELLED,
      cancelledAt: new Date(),
      cancellationReason: reason?.trim() || "Cancelled by guest",
      payments: {
        updateMany: { where: { status: PaymentStatus.PENDING }, data: { status: PaymentStatus.FAILED } },
      },
    },
    include,
  });
  await sendBookingStatusEmail(updated.id);
  return toView(updated);
}
