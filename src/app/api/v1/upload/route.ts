import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";
import { S3StorageProvider } from "@/lib/storage/s3.provider";

export async function POST(req: NextRequest) {
  try {
    const { fileName, mimeType } = await req.json();

    if (!fileName || !mimeType) {
      return sendError("fileName and mimeType are required", 400);
    }

    const storageProvider = new S3StorageProvider();
    const result = await storageProvider.getPresignedUploadUrl(fileName, mimeType);

    return sendSuccess(result, "Presigned upload URL generated");
  } catch (error: any) {
    return sendError(error.message, 500);
  }
}
