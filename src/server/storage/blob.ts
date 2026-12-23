import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { validateImageFile } from "@/server/storage/image-validation";

export type BlobFolder = "collections" | "photos" | "profile";

export interface UploadedImage {
  url: string;
  pathname: string;
  width: number;
  height: number;
}

export async function uploadValidatedImage(
  file: File,
  folder: BlobFolder,
): Promise<UploadedImage> {
  const validated = await validateImageFile(file);
  const pathname = `${folder}/${randomUUID()}.${validated.extension}`;

  const blob = await put(pathname, validated.buffer, {
    access: "public",
    contentType: validated.mimeType,
    addRandomSuffix: false,
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
    width: validated.width,
    height: validated.height,
  };
}

export async function safeDeleteBlobs(
  urlsOrPathnames: string[],
): Promise<void> {
  const targets = urlsOrPathnames.filter((value) => value.trim().length > 0);

  if (targets.length === 0) {
    return;
  }

  try {
    await del(targets);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown blob deletion error.";
    console.warn(`Failed to delete blob storage objects: ${message}`);
  }
}
