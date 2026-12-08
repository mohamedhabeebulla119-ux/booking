import { IBookingRepository } from "../contracts/booking.repository.interface";
import { BookingEntity } from "@/types/entities/booking.entity";
import { BookingFilterDto, CreateBookingDto } from "@/types/dtos/booking.dto";
import { PaginationMeta } from "@/types/api.types";
import { BookingStatus } from "@/types/enums";
import { db } from "@/lib/db/client";

export class PostgresBookingRepository implements IBookingRepository {
  private mapPrismaBookingToEntity(b: any): BookingEntity {
    return {
      id: b.id,
      bookingNumber: b.bookingNumber,
      userId: b.userId,
      roomId: b.roomId,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      adults: b.adults,
      children: b.children,
      totalNights: b.totalNights,
      currency: b.currency,
      subTotal: Number(b.subTotal),
      taxAmount: Number(b.taxAmount),
      serviceCharge: Number(b.serviceCharge),
      totalAmount: Number(b.totalAmount),
      status: b.status as BookingStatus,
      specialRequests: b.specialRequests,
      cancelledAt: b.cancelledAt,
      cancellationReason: b.cancellationReason,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      user: b.user
        ? {
            id: b.user.id,
            roleId: b.user.roleId,
            firstName: b.user.firstName,
            lastName: b.user.lastName,
            email: b.user.email,
            phoneNumber: b.user.phoneNumber,
            country: b.user.country,
            avatarUrl: b.user.avatarUrl,
            createdAt: b.user.createdAt,
            updatedAt: b.user.updatedAt,
          }
        : undefined,
      room: b.room
        ? {
            id: b.room.id,
            roomTypeId: b.room.roomTypeId,
            roomNumber: b.room.roomNumber,
            floor: b.room.floor,
            status: b.room.status,
            customPrice: b.room.customPrice ? Number(b.room.customPrice) : null,
            createdAt: b.room.createdAt,
            updatedAt: b.room.updatedAt,
            roomType: b.room.roomType
              ? {
                  id: b.room.roomType.id,
                  name: b.room.roomType.name,
                  slug: b.room.roomType.slug,
                  description: b.room.roomType.description,
                  basePrice: Number(b.room.roomType.basePrice),
                  maxAdults: b.room.roomType.maxAdults,
                  maxChildren: b.room.roomType.maxChildren,
                  sizeSqM: b.room.roomType.sizeSqM,
                  bedType: b.room.roomType.bedType,
                  createdAt: b.room.roomType.createdAt,
                  updatedAt: b.room.roomType.updatedAt,
                }
              : undefined,
          }
        : undefined,
      payments: b.payments
        ? b.payments.map((p: any) => ({
            id: p.id,
            bookingId: p.bookingId,
            transactionId: p.transactionId,
            gateway: p.gateway,
            amount: Number(p.amount),
            currency: p.currency,
            status: p.status,
            paymentMethod: p.paymentMethod,
            paidAt: p.paidAt,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
          }))
        : [],
    };
  }

  async findById(id: string): Promise<BookingEntity | null> {
    const booking = await db.booking.findUnique({
      where: { id },
      include: {
        user: true,
        room: { include: { roomType: true } },
        payments: true,
      },
    });

    if (!booking) return null;
    return this.mapPrismaBookingToEntity(booking);
  }

  async findByBookingNumber(bookingNumber: string): Promise<BookingEntity | null> {
    const booking = await db.booking.findUnique({
      where: { bookingNumber },
      include: {
        user: true,
        room: { include: { roomType: true } },
        payments: true,
      },
    });

    if (!booking) return null;
    return this.mapPrismaBookingToEntity(booking);
  }

  async findByUserId(userId: string): Promise<BookingEntity[]> {
    const bookings = await db.booking.findMany({
      where: { userId },
      include: {
        user: true,
        room: { include: { roomType: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return bookings.map((b) => this.mapPrismaBookingToEntity(b));
  }

  async findAll(filter: BookingFilterDto): Promise<{ items: BookingEntity[]; pagination: PaginationMeta }> {
    const page = Number(filter.page) || 1;
    const limit = Number(filter.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filter.status) where.status = filter.status;
    if (filter.userId) where.userId = filter.userId;
    if (filter.roomId) where.roomId = filter.roomId;

    const [total, items] = await Promise.all([
      db.booking.count({ where }),
      db.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: true,
          room: { include: { roomType: true } },
          payments: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      items: items.map((b) => this.mapPrismaBookingToEntity(b)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async create(data: CreateBookingDto & {
    bookingNumber: string;
    userId: string;
    totalAmount: number;
    subTotal: number;
    taxAmount: number;
    serviceCharge: number;
    totalNights: number;
  }): Promise<BookingEntity> {
    const booking = await db.booking.create({
      data: {
        bookingNumber: data.bookingNumber,
        userId: data.userId,
        roomId: data.roomId,
        checkInDate: new Date(data.checkInDate),
        checkOutDate: new Date(data.checkOutDate),
        adults: data.adults,
        children: data.children || 0,
        totalNights: data.totalNights,
        currency: data.currency || "LKR",
        subTotal: data.subTotal,
        taxAmount: data.taxAmount,
        serviceCharge: data.serviceCharge,
        totalAmount: data.totalAmount,
        status: BookingStatus.PENDING,
        specialRequests: data.specialRequests,
      },
      include: {
        user: true,
        room: { include: { roomType: true } },
        payments: true,
      },
    });

    return this.mapPrismaBookingToEntity(booking);
  }

  async updateStatus(id: string, status: BookingStatus, cancellationReason?: string): Promise<BookingEntity> {
    const booking = await db.booking.update({
      where: { id },
      data: {
        status,
        ...(status === BookingStatus.CANCELLED && {
          cancelledAt: new Date(),
          cancellationReason: cancellationReason || "Cancelled by user",
        }),
      },
      include: {
        user: true,
        room: { include: { roomType: true } },
        payments: true,
      },
    });

    return this.mapPrismaBookingToEntity(booking);
  }
}
