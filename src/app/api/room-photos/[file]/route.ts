import { db } from "@/lib/db/client";
import { storedPhoto } from "@/lib/room-photos";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const url = "/api/room-photos/" + (await params).file;
  if (!storedPhoto.test(url)) return new Response(null, { status: 404 });
  const photo = await db.roomPhotoFile.findUnique({ where: { url }, select: { data: true } });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.data), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=60, must-revalidate",
      "X-Content-Type-Options": "nosniff" },
  });
}
