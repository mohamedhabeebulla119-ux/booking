import { IBookingRepository } from "@/repositories/contracts/booking.repository.interface";
import { PostgresBookingRepository } from "@/repositories/postgres/booking.repository";
import { PostgresRoomRepository } from "@/repositories/postgres/room.repository";
import { CreateBookingDto, CancelBookingDto, BookingFilterDto } from "@/types/dtos/booking.dto";
import { BookingStatus } from "@/types/enums";

export class BookingService {
  private repo: IBookingRepository;
  private roomRepo: PostgresRoomRepository;

  constructor(bookingRepository?: IBookingRepository) {
    this.repo = bookingRepository || new PostgresBookingRepository();
    this.roomRepo = new PostgresRoomRepository();
  }

  async createBooking(userId: string, data: CreateBookingDto) {
    const room = await this.roomRepo.findById(data.roomId);
    if (!room) {
      throw new Error("Selected room was not found");
    }

    const checkIn = new Date(data.checkInDate);
    const checkOut = new Date(data.checkOutDate);
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const totalNights = Math.max(1, Math.ceil(timeDiff / (1000 * 3600 * 24)));

    const pricePerNight = room.customPrice || room.roomType?.basePrice || 100;
    const subTotal = pricePerNight * totalNights;
    const taxAmount = Number((subTotal * 0.12).toFixed(2)); // 12% VAT
    const serviceCharge = Number((subTotal * 0.10).toFixed(2)); // 10% Service Charge
    const totalAmount = Number((subTotal + taxAmount + serviceCharge).toFixed(2));

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `LK-BK-${year}-${rand}`;

    return this.repo.create({
      ...data,
      userId,
      bookingNumber,
      totalNights,
      subTotal,
      taxAmount,
      serviceCharge,
      totalAmount,
    });
  }

  async getCustomerBookings(userId: string) {
    return this.repo.findByUserId(userId);
  }

  async getBookingById(bookingId: string, userId?: string) {
    const booking = await this.repo.findById(bookingId);
    if (!booking) return null;
    if (userId && booking.userId !== userId) {
      throw new Error("Unauthorized to view this booking");
    }
    return booking;
  }

  async cancelBooking(bookingId: string, userId: string, data: CancelBookingDto) {
    const booking = await this.repo.findById(bookingId);
    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== userId) throw new Error("Unauthorized");
    return this.repo.updateStatus(bookingId, BookingStatus.CANCELLED, data.reason);
  }

  async listAllBookings(filter: BookingFilterDto) {
    return this.repo.findAll(filter);
  }
}

export const bookingService = new BookingService();
