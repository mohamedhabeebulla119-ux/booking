export interface UploadResult {
  url: string;
  key: string;
}

export interface IStorageProvider {
  uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<UploadResult>;
  deleteFile(fileKey: string): Promise<boolean>;
  getPresignedUploadUrl(fileName: string, mimeType: string): Promise<{ uploadUrl: string; fileKey: string }>;
}
