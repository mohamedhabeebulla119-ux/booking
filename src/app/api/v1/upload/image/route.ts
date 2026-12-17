import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// POST /api/v1/upload/image
// Handles multipart/form-data image uploads and stores them in /public/uploads/rooms
export async function POST(req: NextRequest) {
  try {
    const size = Number(req.headers.get("content-length"));
    if (!size || size > 6 * 1024 * 1024) return NextResponse.json({ error: "Invalid size" }, { status: 413 });
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file provided in request" },
        { status: 400 }
      );
    }

    if (typeof file === "string" || file.size > 5242880) return NextResponse.json({ error: "Maximum size 5 MB" }, { status: 413 });
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25000000 });
    const meta = await image.metadata().catch(() => null);
    if (!meta?.format || !["jpeg", "png", "webp"].includes(meta.format)) {
      return NextResponse.json({ error: "Choose a JPEG, PNG or WebP image" }, { status: 415 });
    }
    const buffer = await image.rotate().resize({ width: 2400, withoutEnlargement: true }).webp().toBuffer();
    const uploadDir = path.join(process.cwd(), "public", "uploads", "rooms");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const uniqueFileName = randomUUID() + ".webp";
    const filePath = path.join(uploadDir, uniqueFileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/rooms/${uniqueFileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      message: "Room image uploaded successfully!",
    });
  } catch (error: any) {
    console.error("Error saving uploaded image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process image upload" },
      { status: 500 }
    );
  }
}
