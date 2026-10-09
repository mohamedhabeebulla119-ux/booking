export const storageConfig = {
  provider: (process.env.STORAGE_PROVIDER as 's3' | 'cloudinary') || 's3',
  maxFileSizeMB: 5,
  allowedMimeTypes: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
  ],
  s3: {
    bucket: process.env.AWS_S3_BUCKET_NAME || 'hotel-booking-lk-images',
    region: process.env.AWS_REGION || 'ap-south-1',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  },
};
