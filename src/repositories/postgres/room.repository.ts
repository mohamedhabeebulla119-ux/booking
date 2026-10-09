import { IRoomRepository } from "../contracts/room.repository.interface";
import { RoomEntity } from "@/types/entities/room.entity";
import { CreateRoomDto, RoomFilterDto, UpdateRoomDto } from "@/types/dtos/room.dto";
import { PaginationMeta } from "@/types/api.types";

export class PostgresRoomRepository implements IRoomRepository {
  async findById(id: string): Promise<RoomEntity | null> {
    return null;
  }

  async findBySlug(slug: string): Promise<RoomEntity | null> {
    return null;
  }

  async findAll(filter: RoomFilterDto): Promise<{ items: RoomEntity[]; pagination: PaginationMeta }> {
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

  async findAvailableRooms(checkIn: Date, checkOut: Date, guests: number): Promise<RoomEntity[]> {
    return [];
  }

  async create(data: CreateRoomDto): Promise<RoomEntity> {
    throw new Error("Method not implemented.");
  }

  async update(id: string, data: UpdateRoomDto): Promise<RoomEntity> {
    throw new Error("Method not implemented.");
  }

  async delete(id: string): Promise<boolean> {
    throw new Error("Method not implemented.");
  }
}
