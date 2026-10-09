import { IRoomRepository } from "@/repositories/contracts/room.repository.interface";
import { IBookingRepository } from "@/repositories/contracts/booking.repository.interface";

export class AvailabilityService {
  constructor(
    private roomRepository?: IRoomRepository,
    private bookingRepository?: IBookingRepository
  ) {}

  async checkRoomAvailability(roomId: string, checkIn: Date, checkOut: Date): Promise<boolean> {
    throw new Error("Method not implemented.");
  }

  async findAvailableRooms(checkIn: Date, checkOut: Date, adults: number, children: number) {
    throw new Error("Method not implemented.");
  }
}
