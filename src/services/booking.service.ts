import { IBookingRepository } from "@/repositories/contracts/booking.repository.interface";
import { CreateBookingDto, CancelBookingDto, BookingFilterDto } from "@/types/dtos/booking.dto";

export class BookingService {
  constructor(private bookingRepository?: IBookingRepository) {}

  async createBooking(userId: string, data: CreateBookingDto) {
    throw new Error("Method not implemented.");
  }

  async getCustomerBookings(userId: string) {
    throw new Error("Method not implemented.");
  }

  async getBookingById(bookingId: string, userId?: string) {
    throw new Error("Method not implemented.");
  }

  async cancelBooking(bookingId: string, userId: string, data: CancelBookingDto) {
    throw new Error("Method not implemented.");
  }

  async listAllBookings(filter: BookingFilterDto) {
    throw new Error("Method not implemented.");
  }
}
