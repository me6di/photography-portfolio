import { revalidatePortfolioCache } from "@/server/cache/revalidate";
import { NotFoundError, ValidationError } from "@/server/http/response";
import { findCollectionById } from "@/server/repositories/collection.repository";
import {
  createPhoto,
  deletePhoto as deletePhotoRecord,
  findPhotoById,
  findPhotosByCollectionId,
  reorderPhotos,
  updatePhoto as updatePhotoRecord,
} from "@/server/repositories/photo.repository";
import {
  safeDeleteBlobs,
  uploadValidatedImage,
} from "@/server/storage/blob";
import type {
  CreatePhotoMetadataInput,
  UpdatePhotoInput,
} from "@/server/validators/photo.validator";
import type { Photo } from "@/generated/prisma/client";

const MAX_PHOTO_TITLE_LENGTH = 160;

function assertCompleteReorder(
  existingIds: string[],
  orderedIds: string[],
): void {
  const existingIdSet = new Set(existingIds);

  if (
    existingIds.length !== orderedIds.length ||
    orderedIds.some((id) => !existingIdSet.has(id))
  ) {
    throw new ValidationError(
      "orderedIds must include every existing item exactly once.",
    );
  }
}

function derivePhotoTitle(filename: string): string {
  const baseName = filename.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "");
  const cleaned = baseName.replace(/\s+/g, " ").trim();

  if (cleaned.length === 0) {
    return "Untitled photo";
  }

  return cleaned.slice(0, MAX_PHOTO_TITLE_LENGTH);
}

async function requireCollection(collectionId: string) {
  const collection = await findCollectionById(collectionId);

  if (!collection) {
    throw new NotFoundError("Collection was not found.");
  }

  return collection;
}

export async function addPhotoToCollection(
  collectionId: string,
  file: File,
  metadata?: CreatePhotoMetadataInput,
): Promise<Photo> {
  const collection = await requireCollection(collectionId);
  const uploaded = await uploadValidatedImage(file, "photos");
  const title = metadata?.title?.trim() || derivePhotoTitle(file.name);

  try {
    const photo = await createPhoto({
      collectionId,
      title,
      description: metadata?.description ?? null,
      imageUrl: uploaded.url,
      blobPathname: uploaded.pathname,
      width: uploaded.width,
      height: uploaded.height,
    });

    revalidatePortfolioCache([collection.slug]);
    return photo;
  } catch (error: unknown) {
    await safeDeleteBlobs([uploaded.url]);
    throw error;
  }
}

export async function updatePhoto(
  id: string,
  input: UpdatePhotoInput,
): Promise<Photo> {
  const photo = await findPhotoById(id);

  if (!photo) {
    throw new NotFoundError("Photo was not found.");
  }

  const collection = await requireCollection(photo.collectionId);
  const updated = await updatePhotoRecord(id, {
    title: input.title,
    description: input.description,
  });

  revalidatePortfolioCache([collection.slug]);
  return updated;
}

export async function deletePhoto(id: string): Promise<void> {
  const photo = await findPhotoById(id);

  if (!photo) {
    throw new NotFoundError("Photo was not found.");
  }

  const collection = await requireCollection(photo.collectionId);
  await deletePhotoRecord(id);
  await safeDeleteBlobs([photo.imageUrl, photo.blobPathname]);
  revalidatePortfolioCache([collection.slug]);
}

export async function reorderCollectionPhotos(
  collectionId: string,
  orderedIds: string[],
): Promise<Photo[]> {
  const collection = await requireCollection(collectionId);
  const photos = await findPhotosByCollectionId(collectionId);
  assertCompleteReorder(
    photos.map((photo) => photo.id),
    orderedIds,
  );

  await reorderPhotos(collectionId, orderedIds);
  revalidatePortfolioCache([collection.slug]);
  return findPhotosByCollectionId(collectionId);
}
