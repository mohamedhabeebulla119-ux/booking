import { IUserRepository } from "../contracts/user.repository.interface";
import { UserEntity } from "@/types/entities/user.entity";
import { RegisterDto } from "@/types/dtos/auth.dto";

export class PostgresUserRepository implements IUserRepository {
  async findById(id: string): Promise<UserEntity | null> {
    // Database query placeholder - to be implemented in DB step
    return null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    // Database query placeholder - to be implemented in DB step
    return null;
  }

  async create(data: RegisterDto & { roleId: string; passwordHash: string }): Promise<UserEntity> {
    throw new Error("Method not implemented.");
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity> {
    throw new Error("Method not implemented.");
  }

  async delete(id: string): Promise<boolean> {
    throw new Error("Method not implemented.");
  }
}
