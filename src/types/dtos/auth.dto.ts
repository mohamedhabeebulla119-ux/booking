import { UserEntity } from '../entities/user.entity';

export interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  country?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponseDto {
  user: Omit<UserEntity, 'passwordHash'>;
  token: string;
  refreshToken?: string;
}
