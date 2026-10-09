import { RoleEntity } from './role.entity';

export interface UserEntity {
  id: string;
  roleId: string;
  role?: RoleEntity;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash?: string;
  phoneNumber?: string | null;
  country?: string | null;
  avatarUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
