import { NextRequest } from "next/server";
import { updateRoomSchema } from "@/validations/room.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    return sendSuccess({ id: (await params).id }, "Room details retrieved");
  } catch (error: any) {
    return sendError(error.message, 404);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await req.json();
    const validatedData = updateRoomSchema.parse(body);
    return sendSuccess({ id: (await params).id, ...validatedData }, "Room updated successfully");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    return sendSuccess({ id: (await params).id }, "Room deleted successfully");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
