import { IRoomRepository } from "../contracts/room.repository.interface";
import { RoomEntity } from "@/types/entities/room.entity";
import { CreateRoomDto, RoomFilterDto, UpdateRoomDto } from "@/types/dtos/room.dto";
import { PaginationMeta } from "@/types/api.types";
import { db } from "@/lib/db/client";
import { RoomStatus, BookingStatus } from "@prisma/client";

export class PostgresRoomRepository implements IRoomRepository {
  private mapPrismaRoomToEntity(room: any): RoomEntity {
    return {
      id: room.id,
      roomTypeId: room.roomTypeId,
      roomNumber: room.roomNumber,
      floor: room.floor,
      status: room.status,
      customPrice: room.customPrice ? Number(room.customPrice) : null,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      roomType: room.roomType
        ? {
            id: room.roomType.id,
            name: room.roomType.name,
            slug: room.roomType.slug,
            description: room.roomType.description,
            basePrice: Number(room.roomType.basePrice),
            maxAdults: room.roomType.maxAdults,
            maxChildren: room.roomType.maxChildren,
            sizeSqM: room.roomType.sizeSqM,
            bedType: room.roomType.bedType,
            createdAt: room.roomType.createdAt,
            updatedAt: room.roomType.updatedAt,
          }
        : undefined,
      images: room.images
        ? room.images.map((img: any) => ({
            id: img.id,
            roomId: img.roomId,
            imageUrl: img.imageUrl,
            altText: img.altText,
            isFeatured: img.isFeatured,
            displayOrder: img.displayOrder,
            createdAt: img.createdAt,
          }))
        : [],
      roomAmenities: room.roomAmenities
        ? room.roomAmenities.map((ra: any) => ({
            id: ra.id,
            roomId: ra.roomId,
            amenityId: ra.amenityId,
            amenity: ra.amenity,
          }))
        : [],
    };
  }

  async findById(id: string): Promise<RoomEntity | null> {
    const room = await db.room.findUnique({
      where: { id },
      include: {
        roomType: true,
        images: { orderBy: { displayOrder: "asc" } },
        roomAmenities: { include: { amenity: true } },
      },
    });

    if (!room) return null;
    return this.mapPrismaRoomToEntity(room);
  }

  async findBySlug(slug: string): Promise<RoomEntity | null> {
    const room = await db.room.findFirst({
      where: {
        roomType: { slug },
      },
      include: {
        roomType: true,
        images: { orderBy: { displayOrder: "asc" } },
        roomAmenities: { include: { amenity: true } },
      },
    });

    if (!room) return null;
    return this.mapPrismaRoomToEntity(room);
  }

  async findAll(filter: RoomFilterDto): Promise<{ items: RoomEntity[]; pagination: PaginationMeta }> {
    const page = Number(filter.page) || 1;
    const limit = Number(filter.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filter.roomTypeId) {
      where.roomTypeId = filter.roomTypeId;
    }

    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      where.roomType = {
        basePrice: {
          ...(filter.minPrice !== undefined && { gte: filter.minPrice }),
          ...(filter.maxPrice !== undefined && { lte: filter.maxPrice }),
        },
      };
    }

    const [total, rooms] = await Promise.all([
      db.room.count({ where }),
      db.room.findMany({
        where,
        skip,
        take: limit,
        include: {
          roomType: true,
          images: { orderBy: { displayOrder: "asc" } },
          roomAmenities: { include: { amenity: true } },
        },
        orderBy: { roomNumber: "asc" },
      }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      items: rooms.map((r) => this.mapPrismaRoomToEntity(r)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async findAvailableRooms(checkIn: Date, checkOut: Date, guests: number): Promise<RoomEntity[]> {
    // Rooms that don't have overlapping active bookings
    const rooms = await db.room.findMany({
      where: {
        status: RoomStatus.AVAILABLE,
        roomType: {
          maxAdults: { gte: guests || 1 },
        },
        bookings: {
          none: {
            status: { notIn: [BookingStatus.CANCELLED] },
            AND: [
              { checkInDate: { lt: checkOut } },
              { checkOutDate: { gt: checkIn } },
            ],
          },
        },
      },
      include: {
        roomType: true,
        images: { orderBy: { displayOrder: "asc" } },
        roomAmenities: { include: { amenity: true } },
      },
      orderBy: { roomNumber: "asc" },
    });

    return rooms.map((r) => this.mapPrismaRoomToEntity(r));
  }

  async create(data: CreateRoomDto): Promise<RoomEntity> {
    const room = await db.room.create({
      data: {
        roomNumber: data.roomNumber,
        roomTypeId: data.roomTypeId,
        floor: data.floor,
        status: data.status || RoomStatus.AVAILABLE,
        customPrice: data.customPrice,
        ...(data.amenityIds && data.amenityIds.length > 0 && {
          roomAmenities: {
            create: data.amenityIds.map((amenityId) => ({ amenityId })),
          },
        }),
      },
      include: {
        roomType: true,
        images: true,
        roomAmenities: { include: { amenity: true } },
      },
    });

    return this.mapPrismaRoomToEntity(room);
  }

  async update(id: string, data: UpdateRoomDto): Promise<RoomEntity> {
    const room = await db.room.update({
      where: { id },
      data: {
        ...(data.roomNumber && { roomNumber: data.roomNumber }),
        ...(data.roomTypeId && { roomTypeId: data.roomTypeId }),
        ...(data.floor !== undefined && { floor: data.floor }),
        ...(data.status && { status: data.status }),
        ...(data.customPrice !== undefined && { customPrice: data.customPrice }),
      },
      include: {
        roomType: true,
        images: true,
        roomAmenities: { include: { amenity: true } },
      },
    });

    return this.mapPrismaRoomToEntity(room);
  }

  async delete(id: string): Promise<boolean> {
    await db.room.delete({
      where: { id },
    });
    return true;
  }
}
