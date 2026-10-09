import { RoomStatus } from '../enums';

export interface RoomFilterDto {
  checkInDate?: string;
  checkOutDate?: string;
  adults?: number;
  children?: number;
  minPrice?: number;
  maxPrice?: number;
  roomTypeId?: string;
  amenityIds?: string[];
  page?: number;
  limit?: number;
}

export interface CreateRoomDto {
  roomNumber: string;
  roomTypeId: string;
  floor: number;
  status?: RoomStatus;
  customPrice?: number;
  amenityIds?: string[];
}

export interface UpdateRoomDto extends Partial<CreateRoomDto> {}
