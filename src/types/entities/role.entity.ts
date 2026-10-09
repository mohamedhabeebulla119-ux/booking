import { UserRole } from '../enums';

export interface RoleEntity {
  id: string;
  name: UserRole;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
