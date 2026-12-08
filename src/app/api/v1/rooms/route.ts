import { NextRequest } from "next/server";
import { roomFilterSchema, createRoomSchema } from "@/validations/room.schema";
import { sendSuccess, sendPaginated, sendError } from "@/utils/api-response";
import { roomService } from "@/services/room.service";

export async function GET(req: NextRequest) {
  try {
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const filter = roomFilterSchema.parse(searchParams);

    const result = await roomService.getRooms(filter);
    return sendPaginated(result.items, result.pagination, "Rooms retrieved successfully");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = createRoomSchema.parse(body);

    const newRoom = await roomService.createRoom(validatedData);
    return sendSuccess(newRoom, "Room created successfully", 201);
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
