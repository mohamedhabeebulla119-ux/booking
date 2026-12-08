import { IUserRepository } from "../contracts/user.repository.interface";
import { UserEntity } from "@/types/entities/user.entity";
import { RegisterDto } from "@/types/dtos/auth.dto";
import { db } from "@/lib/db/client";

export class PostgresUserRepository implements IUserRepository {
  private mapPrismaUserToEntity(u: any): UserEntity {
    return {
      id: u.id,
      roleId: u.roleId,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      passwordHash: u.passwordHash,
      phoneNumber: u.phoneNumber,
      country: u.country,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      role: u.role
        ? {
            id: u.role.id,
            name: u.role.name,
            description: u.role.description,
            createdAt: u.role.createdAt,
            updatedAt: u.role.updatedAt,
          }
        : undefined,
    };
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await db.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!user) return null;
    return this.mapPrismaUserToEntity(user);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await db.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) return null;
    return this.mapPrismaUserToEntity(user);
  }

  async create(data: RegisterDto & { roleId: string; passwordHash: string }): Promise<UserEntity> {
    const user = await db.user.create({
      data: {
        roleId: data.roleId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash: data.passwordHash,
        phoneNumber: data.phoneNumber,
        country: data.country,
      },
      include: { role: true },
    });

    return this.mapPrismaUserToEntity(user);
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity> {
    const user = await db.user.update({
      where: { id },
      data: {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName && { lastName: data.lastName }),
        ...(data.phoneNumber !== undefined && { phoneNumber: data.phoneNumber }),
        ...(data.country !== undefined && { country: data.country }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.roleId && { roleId: data.roleId }),
      },
      include: { role: true },
    });

    return this.mapPrismaUserToEntity(user);
  }

  async delete(id: string): Promise<boolean> {
    await db.user.delete({
      where: { id },
    });
    return true;
  }
}
