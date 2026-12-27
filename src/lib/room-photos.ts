import type { Prisma } from "@prisma/client";

export const roomTypePhotoRooms = {
  rooms: {
    orderBy: { roomNumber: "asc" },
    include: {
      images: {
        orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
        select: { id: true, imageUrl: true },
      },
    },
  },
} satisfies Prisma.RoomTypeInclude;

export const MAX_ROOM_PHOTOS = 20;

export const storedPhoto = /^\/api\/room-photos\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.webp$/;

export function roomPhotos(input: unknown) {
  if (!Array.isArray(input) || input.length > MAX_ROOM_PHOTOS) return null;
  const urls = new Set<string>();
  for (const url of input) {
    if (typeof url !== "string" || (!storedPhoto.test(url) && !/^\/(uploads\/rooms|images)\/[\w./-]+\.(webp|png|jpe?g|avif)$/i.test(url)) || url.includes("..")) return null;
    urls.add(url);
  }
  return Array.from(urls, (imageUrl, i) => ({ imageUrl, displayOrder: i + 1, isFeatured: i === 0 }));
}
