import { RoomTypeEntity } from "@/types/entities/room-type.entity";

export interface IRoomTypeRepository {
  findById(id: string): Promise<RoomTypeEntity | null>;
  findAll(): Promise<RoomTypeEntity[]>;
  create(data: Omit<RoomTypeEntity, "id" | "createdAt" | "updatedAt">): Promise<RoomTypeEntity>;
  update(id: string, data: Partial<RoomTypeEntity>): Promise<RoomTypeEntity>;
  delete(id: string): Promise<boolean>;
}
