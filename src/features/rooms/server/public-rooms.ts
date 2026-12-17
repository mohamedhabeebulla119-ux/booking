import { BookingStatus, RoomStatus } from "@prisma/client";
import { db } from "@/lib/db/client";
import { createHash } from "crypto";
import { getRoomTypeImages } from "@/data/room-type-images";

/** Booking statuses that occupy a room for their date range. */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
  BookingStatus.CHECKED_IN,
];

/** Physical room statuses that may be sold to guests. */
const SELLABLE_ROOM_STATUSES: RoomStatus[] = [RoomStatus.AVAILABLE];

/** Shown only when the admin has not uploaded any photo for a room yet. */
export const ROOM_PLACEHOLDER_IMAGE = "/images/room-placeholder.svg";

export interface PublicRoomType {
  id: string;
  slug: string;
  roomTypeId: string;
  /** Physical rooms sold under this listing */
  roomIds: string[];
  name: string;
  tagline: string;
  description: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  /** null when the admin has not entered a size */
  sizeSqM: number | null;
  /** null when the admin has not entered a bed type */
  bedType: string | null;
  image: string;
  galleryImages: string[];
  badge?: string;
  remainingCount: number;
  totalRooms: number;
  amenities: string[];
  rating: number | null;
  reviewCount: number;
}

function firstSentence(text: string): string {
  const match = text.match(/^[^.!?]+[.!?]?/);
  return (match ? match[0] : text).trim();
}

/** Parses a YYYY-MM-DD string into a UTC date, or returns null. */
export function parseStayDate(value?: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value ? null : d;
}

/**
 * Loads room types from the database for the public site, with live
 * availability for the requested stay dates (when given).
 */
export async function getPublicRoomTypes(checkIn?: string, checkOut?: string): Promise<PublicRoomType[]> {
  const start = parseStayDate(checkIn);
  const end = parseStayDate(checkOut);
  const hasRange = !!start && !!end && end > start;

  const [roomTypes, typeImages] = await Promise.all([
    db.roomType.findMany({
      orderBy: { basePrice: "asc" },
      include: {
        rooms: {
          include: {
            images: { orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }] },
            roomAmenities: { include: { amenity: true } },
            bookings: hasRange
              ? {
                  where: {
                    status: { in: ACTIVE_BOOKING_STATUSES },
                    checkInDate: { lt: end! },
                    checkOutDate: { gt: start! },
                  },
                  select: { id: true },
                }
              : { where: { id: "__none__" }, select: { id: true } },
          },
        },
      },
    }),
    Promise.resolve(getRoomTypeImages()),
  ]);

  const roomIds = roomTypes.flatMap((t) => t.rooms.map((r) => r.id));
  const reviews = roomIds.length
    ? await db.review.findMany({
        where: { isApproved: true, booking: { roomId: { in: roomIds } } },
        select: { rating: true, booking: { select: { room: { select: { roomTypeId: true } } } } },
      })
    : [];

  const listings: PublicRoomType[] = [];

  roomTypes.forEach((t, idx) => {
    if (t.rooms.length === 0) return;

    // Group the physical rooms of this type into sellable options: rooms with the
    // same nightly price, size and specifications are interchangeable for a guest.
    const groups = new Map<string, typeof t.rooms>();
    for (const r of t.rooms) {
      const price = Number(r.customPrice ?? t.basePrice);
      const size = r.sizeSqM ?? t.sizeSqM ?? 0;
      const specs = r.roomAmenities.map((ra) => ra.amenityId).sort().join(",");
      const key = `${price}|${size}|${specs}`;
      groups.set(key, [...(groups.get(key) ?? []), r]);
    }

    const groupList = Array.from(groups.entries());
    const allAmenitySets = groupList.map(([, rooms]) => new Set(rooms[0].roomAmenities.map((ra) => ra.amenity.name)));

    const typeReviews = reviews.filter((rv) => rv.booking.room.roomTypeId === t.id);
    const rating = typeReviews.length
      ? Math.round((typeReviews.reduce((sum, rv) => sum + rv.rating, 0) / typeReviews.length) * 10) / 10
      : null;

    groupList.forEach(([key, rooms], gIdx) => {
      const sample = rooms[0];
      const sellable = rooms.filter((r) => SELLABLE_ROOM_STATUSES.includes(r.status));
      const free = sellable.filter((r) => r.bookings.length === 0);
      // Most guest-relevant specs first (view, balcony, bathroom …)
      const CATEGORY_ORDER = ["View", "Outdoor", "Bathroom", "Room", "Dining", "General"];
      const rank = (c: string | null) => {
        const i = CATEGORY_ORDER.indexOf(c ?? "");
        return i === -1 ? CATEGORY_ORDER.length : i;
      };
      const amenities = [...sample.roomAmenities]
        .sort((x, y) => rank(x.amenity.category) - rank(y.amenity.category))
        .map((ra) => ra.amenity.name);

      // Features that set this option apart from the type's other options
      const distinctive =
        groupList.length > 1 ? amenities.filter((a) => allAmenitySets.some((set) => !set.has(a))) : [];
      const size = sample.sizeSqM ?? t.sizeSqM ?? null;
      const variantLabel =
        groupList.length > 1
          ? distinctive.slice(0, 2).join(" · ") || (size ? `${size} m²` : `Option ${gIdx + 1}`)
          : undefined;

      const roomImages = rooms.flatMap((r) => r.images.map((i) => i.imageUrl));
      // Only photos the admin uploaded — never stock filler
      const realPhotos = Array.from(new Set([...roomImages, ...(typeImages[t.id] ? [typeImages[t.id]] : [])]));
      const mainImage = realPhotos[0] || ROOM_PLACEHOLDER_IMAGE;
      const gallery = realPhotos;

      const slug =
        groupList.length > 1 ? `${t.slug}-${createHash("sha1").update(key).digest("hex").slice(0, 6)}` : t.slug;

      listings.push({
        id: slug,
        slug,
        roomTypeId: t.id,
        roomIds: rooms.map((r) => r.id),
        name: variantLabel ? `${t.name} — ${variantLabel}` : t.name,
        tagline: firstSentence(t.description),
        description: t.description,
        basePrice: Number(sample.customPrice ?? t.basePrice),
        maxAdults: t.maxAdults,
        maxChildren: t.maxChildren,
        sizeSqM: size,
        bedType: t.bedType?.trim() || null,
        image: mainImage,
        galleryImages: gallery,
        remainingCount: free.length,
        totalRooms: rooms.length,
        amenities,
        rating,
        reviewCount: typeReviews.length,
      });
    });
  });

  return listings.sort((x, y) => x.basePrice - y.basePrice);
}

/**
 * Resolves a public listing slug (room type slug or "type-slug-<variant>")
 * to the physical rooms a booking for it may use.
 */
export async function resolveListingRooms(slug: string): Promise<{ roomTypeId: string; roomIds: string[] } | null> {
  const all = await getPublicRoomTypes();
  const hit = all.find((r) => r.slug === slug);
  if (hit) return { roomTypeId: hit.roomTypeId, roomIds: hit.roomIds };

  // Legacy links that use the plain room type slug: any room of that type
  const type = await db.roomType.findUnique({ where: { slug }, include: { rooms: { select: { id: true } } } });
  return type ? { roomTypeId: type.id, roomIds: type.rooms.map((r) => r.id) } : null;
}

export async function getPublicRoomTypeBySlug(slug: string, checkIn?: string, checkOut?: string) {
  const all = await getPublicRoomTypes(checkIn, checkOut);
  return all.find((r) => r.slug === slug) ?? null;
}
