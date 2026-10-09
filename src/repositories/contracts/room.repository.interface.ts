import { RoomEntity } from "@/types/entities/room.entity";
import { CreateRoomDto, RoomFilterDto, UpdateRoomDto } from "@/types/dtos/room.dto";
import { PaginationMeta } from "@/types/api.types";

export interface IRoomRepository {
  findById(id: string): Promise<RoomEntity | null>;
  findBySlug(slug: string): Promise<RoomEntity | null>;
  findAll(filter: RoomFilterDto): Promise<{ items: RoomEntity[]; pagination: PaginationMeta }>;
  findAvailableRooms(checkIn: Date, checkOut: Date, guests: number): Promise<RoomEntity[]>;
  create(data: CreateRoomDto): Promise<RoomEntity>;
  update(id: string, data: UpdateRoomDto): Promise<RoomEntity>;
  delete(id: string): Promise<boolean>;
}
