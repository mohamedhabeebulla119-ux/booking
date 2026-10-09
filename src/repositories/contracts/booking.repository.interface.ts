import { BookingEntity } from "@/types/entities/booking.entity";
import { BookingFilterDto, CreateBookingDto } from "@/types/dtos/booking.dto";
import { PaginationMeta } from "@/types/api.types";
import { BookingStatus } from "@/types/enums";

export interface IBookingRepository {
  findById(id: string): Promise<BookingEntity | null>;
  findByBookingNumber(bookingNumber: string): Promise<BookingEntity | null>;
  findByUserId(userId: string): Promise<BookingEntity[]>;
  findAll(filter: BookingFilterDto): Promise<{ items: BookingEntity[]; pagination: PaginationMeta }>;
  create(data: CreateBookingDto & { bookingNumber: string; userId: string; totalAmount: number; subTotal: number; taxAmount: number; serviceCharge: number; totalNights: number }): Promise<BookingEntity>;
  updateStatus(id: string, status: BookingStatus, cancellationReason?: string): Promise<BookingEntity>;
}
