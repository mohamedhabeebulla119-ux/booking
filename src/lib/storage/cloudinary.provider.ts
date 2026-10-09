import { IStorageProvider, UploadResult } from "./storage.interface";

export class CloudinaryStorageProvider implements IStorageProvider {
  async uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<UploadResult> {
    return {
      url: `https://res.cloudinary.com/demo/image/upload/${fileName}`,
      key: fileName,
    };
  }

  async deleteFile(fileKey: string): Promise<boolean> {
    return true;
  }

  async getPresignedUploadUrl(fileName: string, mimeType: string): Promise<{ uploadUrl: string; fileKey: string }> {
    return {
      uploadUrl: `https://api.cloudinary.com/v1_1/demo/image/upload`,
      fileKey: fileName,
    };
  }
}
