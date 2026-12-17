// Keep the multipart request under the hosting provider's body limit.
export async function uploadPhotoForm(file: File) {
  if (file.size > 5 * 1024 * 1024) throw Error("Over 5 MB");
  const form = new FormData();
  if (file.size <= 4 * 1024 * 1024) {
    form.append("file", file);
    return form;
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw Error("Choose JPEG, PNG or WebP");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw Error("Cannot resize this image");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (!blob || blob.size > 4 * 1024 * 1024) throw Error("Please choose a smaller photo");
    form.append("file", blob, "room.jpg");
    return form;
  } finally {
    bitmap.close();
  }
}
