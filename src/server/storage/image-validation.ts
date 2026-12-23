import { imageSize } from "image-size";
import { ValidationError } from "@/server/http/response";

export const MAX_IMAGE_FILE_SIZE_BYTES = 1 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION_PX = 10000;

const JPEG_MIME_TYPE = "image/jpeg";
const PNG_MIME_TYPE = "image/png";
const WEBP_MIME_TYPE = "image/webp";

export type AllowedImageMimeType =
  | typeof JPEG_MIME_TYPE
  | typeof PNG_MIME_TYPE
  | typeof WEBP_MIME_TYPE;

export type AllowedImageExtension = "jpg" | "png" | "webp";

export interface ValidatedImage {
  buffer: Buffer;
  mimeType: AllowedImageMimeType;
  extension: AllowedImageExtension;
  width: number;
  height: number;
}

interface DetectedImageFormat {
  mimeType: AllowedImageMimeType;
  extension: AllowedImageExtension;
  imageSizeType: "jpg" | "png" | "webp";
}

const JPEG_FORMAT: DetectedImageFormat = {
  mimeType: JPEG_MIME_TYPE,
  extension: "jpg",
  imageSizeType: "jpg",
};

const PNG_FORMAT: DetectedImageFormat = {
  mimeType: PNG_MIME_TYPE,
  extension: "png",
  imageSizeType: "png",
};

const WEBP_FORMAT: DetectedImageFormat = {
  mimeType: WEBP_MIME_TYPE,
  extension: "webp",
  imageSizeType: "webp",
};

function hasPrefix(buffer: Buffer, bytes: readonly number[]): boolean {
  if (buffer.length < bytes.length) {
    return false;
  }

  return bytes.every((value, index) => buffer[index] === value);
}

function detectImageFormat(buffer: Buffer): DetectedImageFormat | null {
  if (hasPrefix(buffer, [0xff, 0xd8, 0xff])) {
    return JPEG_FORMAT;
  }

  if (hasPrefix(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return PNG_FORMAT;
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return WEBP_FORMAT;
  }

  return null;
}

function assertValidDimensions(width: number, height: number): void {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new ValidationError("Image dimensions are invalid.");
  }

  if (width > MAX_IMAGE_DIMENSION_PX || height > MAX_IMAGE_DIMENSION_PX) {
    throw new ValidationError(
      `Image dimensions must not exceed ${MAX_IMAGE_DIMENSION_PX}px.`,
    );
  }
}

export async function validateImageFile(file: File): Promise<ValidatedImage> {
  if (file.size <= 0) {
    throw new ValidationError("Image file is empty.");
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    throw new ValidationError("Image file must be 1 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.byteLength <= 0) {
    throw new ValidationError("Image file is empty.");
  }

  if (buffer.byteLength > MAX_IMAGE_FILE_SIZE_BYTES) {
    throw new ValidationError("Image file must be 1 MB or smaller.");
  }

  const format = detectImageFormat(buffer);

  if (!format) {
    throw new ValidationError(
      "Only JPEG, PNG, and WebP images are allowed.",
    );
  }

  let width: number;
  let height: number;
  let detectedType: string | undefined;

  try {
    const dimensions = imageSize(buffer);
    width = dimensions.width;
    height = dimensions.height;
    detectedType = dimensions.type;
  } catch {
    throw new ValidationError("The image file is corrupted or unreadable.");
  }

  if (detectedType !== undefined && detectedType !== format.imageSizeType) {
    throw new ValidationError("Only JPEG, PNG, and WebP images are allowed.");
  }

  assertValidDimensions(width, height);

  return {
    buffer,
    mimeType: format.mimeType,
    extension: format.extension,
    width,
    height,
  };
}
