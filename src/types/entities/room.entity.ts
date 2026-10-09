import { RoomStatus } from '../enums';
import { RoomTypeEntity } from './room-type.entity';
import { RoomImageEntity } from './room-image.entity';
import { RoomAmenityEntity } from './room-amenity.entity';

export interface RoomEntity {
  id: string;
  roomTypeId: string;
  roomType?: RoomTypeEntity;
  roomNumber: string;
  floor: number;
  status: RoomStatus;
  customPrice?: number | null;
  createdAt: Date;
  updatedAt: Date;
  images?: RoomImageEntity[];
  roomAmenities?: RoomAmenityEntity[];
}
