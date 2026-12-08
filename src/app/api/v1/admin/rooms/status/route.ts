import { NextRequest } from "next/server";
import { db } from "@/lib/db/client";
import { sendSuccess, sendError } from "@/utils/api-response";
import { RoomStatus } from "@prisma/client";

export async function PATCH(req: NextRequest) {
  try {
    const { roomId, status } = await req.json();
    if (!roomId || !status) {
      return sendError("roomId and status are required", 400);
    }

    const updated = await db.room.update({
      where: { id: roomId },
      data: {
        status: status as RoomStatus,
      },
    });

    return sendSuccess(updated, `Room status changed to ${status}`);
  } catch (err: any) {
    return sendError(err.message, 500);
  }
}
