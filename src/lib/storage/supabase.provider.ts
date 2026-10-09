import { IStorageProvider, UploadResult } from "./storage.interface";

export class SupabaseStorageProvider implements IStorageProvider {
  private bucketName = "room-images";

  async uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<UploadResult> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    return {
      url: `${supabaseUrl}/storage/v1/object/public/${this.bucketName}/${fileName}`,
      key: fileName,
    };
  }

  async deleteFile(fileKey: string): Promise<boolean> {
    return true;
  }

  async getPresignedUploadUrl(fileName: string, mimeType: string): Promise<{ uploadUrl: string; fileKey: string }> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    return {
      uploadUrl: `${supabaseUrl}/storage/v1/object/upload/sign/${this.bucketName}/${fileName}`,
      fileKey: fileName,
    };
  }
}
