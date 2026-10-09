export interface RoomTypeEntity {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  sizeSqM?: number | null;
  bedType?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
