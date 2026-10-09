import { AmenityEntity } from "@/types/entities/amenity.entity";

export interface IAmenityRepository {
  findById(id: string): Promise<AmenityEntity | null>;
  findAll(): Promise<AmenityEntity[]>;
  create(data: Omit<AmenityEntity, "id" | "createdAt">): Promise<AmenityEntity>;
  delete(id: string): Promise<boolean>;
}
