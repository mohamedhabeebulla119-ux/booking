import { BookingStatus } from '../enums';
import { UserEntity } from './user.entity';
import { RoomEntity } from './room.entity';
import { PaymentEntity } from './payment.entity';

export interface BookingEntity {
  id: string;
  bookingNumber: string;
  userId: string;
  user?: UserEntity;
  roomId: string;
  room?: RoomEntity;
  checkInDate: Date;
  checkOutDate: Date;
  adults: number;
  children: number;
  totalNights: number;
  currency: string;
  subTotal: number;
  taxAmount: number;
  serviceCharge: number;
  totalAmount: number;
  status: BookingStatus;
  specialRequests?: string | null;
  cancelledAt?: Date | null;
  cancellationReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
  payments?: PaymentEntity[];
}
