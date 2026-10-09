import { NextRequest } from "next/server";
import { roomFilterSchema, createRoomSchema } from "@/validations/room.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const filter = roomFilterSchema.parse(searchParams);

    // Business logic to be delegated to RoomService
    return sendSuccess([], "Rooms retrieved successfully");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = createRoomSchema.parse(body);

    return sendSuccess(validatedData, "Room created successfully", 201);
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
