export interface RoomImageEntity {
  id: string;
  roomId: string;
  imageUrl: string;
  altText?: string | null;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: Date;
}
