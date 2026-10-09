import { UserEntity } from "@/types/entities/user.entity";
import { RegisterDto } from "@/types/dtos/auth.dto";

export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(data: RegisterDto & { roleId: string; passwordHash: string }): Promise<UserEntity>;
  update(id: string, data: Partial<UserEntity>): Promise<UserEntity>;
  delete(id: string): Promise<boolean>;
}
