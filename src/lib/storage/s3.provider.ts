import { IStorageProvider, UploadResult } from "./storage.interface";
import { storageConfig } from "@/config/storage.config";

export class S3StorageProvider implements IStorageProvider {
  async uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<UploadResult> {
    // S3 client integration stub - to be implemented in cloud storage step
    return {
      url: `https://${storageConfig.s3.bucket}.s3.${storageConfig.s3.region}.amazonaws.com/${fileName}`,
      key: fileName,
    };
  }

  async deleteFile(fileKey: string): Promise<boolean> {
    return true;
  }

  async getPresignedUploadUrl(fileName: string, mimeType: string): Promise<{ uploadUrl: string; fileKey: string }> {
    return {
      uploadUrl: `https://${storageConfig.s3.bucket}.s3.${storageConfig.s3.region}.amazonaws.com/presigned-${fileName}`,
      fileKey: fileName,
    };
  }
}
