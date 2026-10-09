import { IRoomRepository } from "@/repositories/contracts/room.repository.interface";
import { CreateRoomDto, RoomFilterDto, UpdateRoomDto } from "@/types/dtos/room.dto";

export class RoomService {
  constructor(private roomRepository?: IRoomRepository) {}

  async getRooms(filter: RoomFilterDto) {
    throw new Error("Method not implemented.");
  }

  async getRoomBySlug(slug: string) {
    throw new Error("Method not implemented.");
  }

  async createRoom(data: CreateRoomDto) {
    throw new Error("Method not implemented.");
  }

  async updateRoom(id: string, data: UpdateRoomDto) {
    throw new Error("Method not implemented.");
  }

  async deleteRoom(id: string) {
    throw new Error("Method not implemented.");
  }
}
