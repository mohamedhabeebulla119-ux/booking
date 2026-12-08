import { IRoomRepository } from "@/repositories/contracts/room.repository.interface";
import { PostgresRoomRepository } from "@/repositories/postgres/room.repository";
import { CreateRoomDto, RoomFilterDto, UpdateRoomDto } from "@/types/dtos/room.dto";

export class RoomService {
  private repo: IRoomRepository;

  constructor(roomRepository?: IRoomRepository) {
    this.repo = roomRepository || new PostgresRoomRepository();
  }

  async getRooms(filter: RoomFilterDto) {
    return this.repo.findAll(filter);
  }

  async getRoomBySlug(slug: string) {
    return this.repo.findBySlug(slug);
  }

  async getRoomById(id: string) {
    return this.repo.findById(id);
  }

  async getAvailableRooms(checkIn: Date, checkOut: Date, guests: number) {
    return this.repo.findAvailableRooms(checkIn, checkOut, guests);
  }

  async createRoom(data: CreateRoomDto) {
    return this.repo.create(data);
  }

  async updateRoom(id: string, data: UpdateRoomDto) {
    return this.repo.update(id, data);
  }

  async deleteRoom(id: string) {
    return this.repo.delete(id);
  }
}

export const roomService = new RoomService();
