import { z } from "zod";
import { RoomStatus } from "../types/enums";

export const roomFilterSchema = z.object({
  checkInDate: z.string().optional(),
  checkOutDate: z.string().optional(),
  adults: z.coerce.number().min(1).default(1),
  children: z.coerce.number().min(0).default(0),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  roomTypeId: z.string().uuid().optional(),
  amenityIds: z
    .union([z.string().uuid(), z.array(z.string().uuid())])
    .transform((v) => (Array.isArray(v) ? v : [v]))
    .optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
});

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  roomTypeId: z.string().uuid("Invalid room type ID"),
  floor: z.coerce.number().int().min(0),
  status: z.nativeEnum(RoomStatus).default(RoomStatus.AVAILABLE),
  customPrice: z.coerce.number().min(0).optional(),
  amenityIds: z.array(z.string().uuid()).optional(),
});

export const updateRoomSchema = createRoomSchema.partial();
