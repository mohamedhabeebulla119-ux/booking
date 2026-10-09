import { IBookingRepository } from "../contracts/booking.repository.interface";
import { BookingEntity } from "@/types/entities/booking.entity";
import { BookingFilterDto, CreateBookingDto } from "@/types/dtos/booking.dto";
import { PaginationMeta } from "@/types/api.types";
import { BookingStatus } from "@/types/enums";

export class PostgresBookingRepository implements IBookingRepository {
  async findById(id: string): Promise<BookingEntity | null> {
    return null;
  }

  async findByBookingNumber(bookingNumber: string): Promise<BookingEntity | null> {
    return null;
  }

  async findByUserId(userId: string): Promise<BookingEntity[]> {
    return [];
  }

  async findAll(filter: BookingFilterDto): Promise<{ items: BookingEntity[]; pagination: PaginationMeta }> {
    return {
      items: [],
      pagination: {
        page: filter.page || 1,
        limit: filter.limit || 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  }

  async create(data: CreateBookingDto & { bookingNumber: string; userId: string; totalAmount: number; subTotal: number; taxAmount: number; serviceCharge: number; totalNights: number }): Promise<BookingEntity> {
    throw new Error("Method not implemented.");
  }

  async updateStatus(id: string, status: BookingStatus, cancellationReason?: string): Promise<BookingEntity> {
    throw new Error("Method not implemented.");
  }
}
