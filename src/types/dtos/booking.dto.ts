import { BookingStatus } from '../enums';

export interface CreateBookingDto {
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  currency?: string;
  specialRequests?: string;
}

export interface CancelBookingDto {
  reason: string;
}

export interface BookingFilterDto {
  status?: BookingStatus;
  userId?: string;
  roomId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}
