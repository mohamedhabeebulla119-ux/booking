import { UserEntity } from './user.entity';

export interface ReviewEntity {
  id: string;
  userId: string;
  user?: UserEntity;
  bookingId: string;
  rating: number; // 1-5
  title?: string | null;
  comment: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}
