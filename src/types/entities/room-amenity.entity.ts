import { AmenityEntity } from './amenity.entity';

export interface RoomAmenityEntity {
  id: string;
  roomId: string;
  amenityId: string;
  amenity?: AmenityEntity;
}
