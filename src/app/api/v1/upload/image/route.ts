import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { Prisma } from "@prisma/client";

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
    const buffer = await image.rotate().resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer();
    if (buffer.length > 3500000) return NextResponse.json({ error: "Please choose a smaller image" }, { status: 413 });
    const uniqueFileName = randomUUID() + ".webp";
    const publicUrl = "/api/room-photos/" + uniqueFileName;
    // A cancelled form has no room link. Only sweep old, unattached drafts.
    await db.$transaction(async tx => {
      const expired = await tx.$queryRaw<{ url: string }[]>`
        SELECT url FROM public.room_photo_files f
        WHERE f."createdAt" < now() - interval '24 hours'
          AND NOT EXISTS (SELECT FROM public.room_images WHERE "imageUrl"=f.url)
          AND NOT EXISTS (SELECT FROM public.room_types WHERE "imageUrl"=f.url)
        LIMIT 50 FOR UPDATE SKIP LOCKED`;
      if (expired.length) {
        await tx.$executeRaw`
          DELETE FROM public.room_photo_files f WHERE url IN (${Prisma.join(expired.map(row => row.url))})
            AND NOT EXISTS (SELECT FROM public.room_images WHERE "imageUrl"=f.url)
            AND NOT EXISTS (SELECT FROM public.room_types WHERE "imageUrl"=f.url)`;
      }
      await tx.roomPhotoFile.create({ data: { url: publicUrl, data: buffer }, select: { url: true } });
    });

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
