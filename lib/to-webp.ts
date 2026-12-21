/**
 * Converts an image file to WebP in the browser before upload, so stored images
 * are small and never need Vercel Image Optimization. Large images are scaled down
 * to `maxWidth`. Non-images, SVGs and GIFs are returned unchanged.
 */
export async function toWebp(file: File, { maxWidth = 1600, quality = 0.82 } = {}): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  // Some old browsers fall back to PNG when WebP encoding isn't supported; keep the original then.
  if (!blob || blob.type !== "image/webp") return file;
  if (file.type === "image/webp" && blob.size >= file.size) return file;
  const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
  return new File([blob], name, { type: "image/webp" });
}
