export const MAX_IMAGE_FILE_SIZE_BYTES = 1 * 1024 * 1024;
export const ALLOWED_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const IMAGE_UPLOAD_GUIDANCE =
  "JPEG, PNG, or WebP only. Recommended size is about 500 KB; maximum is 1 MB.";

export function validateClientImageFile(file: File): string | null {
  if (file.size <= 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return "Image file must be 1 MB or smaller.";
  }

  const mimeType = file.type.trim().toLowerCase();

  if (mimeType.length > 0 && !ALLOWED_MIME_TYPES.has(mimeType)) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${Math.round(kilobytes)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}
