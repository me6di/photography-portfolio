import { revalidatePortfolioCache } from "@/server/cache/revalidate";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/server/http/response";
import {
  createCollection as createCollectionRecord,
  deleteCollection as deleteCollectionRecord,
  findAllCollections,
  findCollectionById,
  findCollectionBySlug,
  reorderCollections as reorderCollectionRecords,
  slugExists,
  updateCollection as updateCollectionRecord,
  type CollectionWithPhotoCount,
  type CollectionWithPhotos,
} from "@/server/repositories/collection.repository";
import {
  safeDeleteBlobs,
  uploadValidatedImage,
} from "@/server/storage/blob";
import {
  isReservedSlug,
  type CreateCollectionInput,
  type UpdateCollectionInput,
} from "@/server/validators/collection.validator";
import { slugifyTitle } from "@/server/validators/common.validator";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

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

async function allocateUniqueSlug(baseSlug: string): Promise<string> {
  if (!isReservedSlug(baseSlug) && !(await slugExists(baseSlug))) {
    return baseSlug;
  }

  for (let suffix = 2; suffix <= 1000; suffix += 1) {
    const candidate = `${baseSlug}-${suffix}`;

    if (!isReservedSlug(candidate) && !(await slugExists(candidate))) {
      return candidate;
    }
  }

  throw new ConflictError("Unable to allocate a unique collection slug.");
}

async function resolveCreateSlug(
  title: string,
  requestedSlug?: string,
): Promise<string> {
  if (requestedSlug) {
    if (await slugExists(requestedSlug)) {
      throw new ConflictError("A collection with this slug already exists.");
    }

    return requestedSlug;
  }

  const generatedSlug = slugifyTitle(title);

  if (!generatedSlug) {
    throw new ValidationError(
      "Unable to generate a slug from the title. Provide a slug explicitly.",
    );
  }

  return allocateUniqueSlug(generatedSlug);
}

export async function getPublicCollections(): Promise<
  CollectionWithPhotoCount[]
> {
  return findAllCollections({ publishedOnly: true });
}

export async function getPublicCollectionBySlug(
  slug: string,
): Promise<CollectionWithPhotos> {
  const collection = await findCollectionBySlug(slug, { publishedOnly: true });

  if (!collection) {
    throw new NotFoundError("Collection was not found.");
  }

  return collection;
}

export async function getPublicCollectionBySlugOrNull(
  slug: string,
): Promise<CollectionWithPhotos | null> {
  return findCollectionBySlug(slug, { publishedOnly: true });
}

export async function getAdminCollections(): Promise<
  CollectionWithPhotoCount[]
> {
  return findAllCollections();
}

export async function getAdminCollectionById(
  id: string,
): Promise<CollectionWithPhotos> {
  const collection = await findCollectionById(id);

  if (!collection) {
    throw new NotFoundError("Collection was not found.");
  }

  return collection;
}

export async function createCollection(
  input: CreateCollectionInput,
  coverFile: File,
): Promise<CollectionWithPhotos> {
  const slug = await resolveCreateSlug(input.title, input.slug);
  const uploaded = await uploadValidatedImage(coverFile, "collections");

  try {
    const collection = await createCollectionRecord({
      title: input.title,
      slug,
      description: input.description ?? null,
      coverImageUrl: uploaded.url,
      coverBlobPathname: uploaded.pathname,
      coverWidth: uploaded.width,
      coverHeight: uploaded.height,
      isPublished: input.isPublished ?? true,
    });

    revalidatePortfolioCache([collection.slug]);
    return collection;
  } catch (error: unknown) {
    await safeDeleteBlobs([uploaded.url]);

    if (isUniqueConstraintError(error)) {
      throw new ConflictError("A collection with this slug already exists.");
    }

    throw error;
  }
}

export async function updateCollection(
  id: string,
  input: UpdateCollectionInput,
  newCoverFile?: File,
): Promise<CollectionWithPhotos> {
  const existing = await getAdminCollectionById(id);
  const hasMetadataChange =
    input.title !== undefined ||
    input.slug !== undefined ||
    input.description !== undefined ||
    input.isPublished !== undefined;

  if (!hasMetadataChange && !newCoverFile) {
    throw new ValidationError("At least one collection field must be provided.");
  }

  if (input.slug && input.slug !== existing.slug) {
    if (await slugExists(input.slug, existing.id)) {
      throw new ConflictError("A collection with this slug already exists.");
    }
  }

  const uploaded = newCoverFile
    ? await uploadValidatedImage(newCoverFile, "collections")
    : undefined;

  try {
    const updated = await updateCollectionRecord(id, {
      title: input.title,
      slug: input.slug,
      description: input.description,
      isPublished: input.isPublished,
      ...(uploaded
        ? {
            coverImageUrl: uploaded.url,
            coverBlobPathname: uploaded.pathname,
            coverWidth: uploaded.width,
            coverHeight: uploaded.height,
          }
        : {}),
    });

    if (uploaded) {
      await safeDeleteBlobs([existing.coverImageUrl, existing.coverBlobPathname]);
    }

    const slugsToRevalidate = [existing.slug];
    if (updated.slug !== existing.slug) {
      slugsToRevalidate.push(updated.slug);
    }

    revalidatePortfolioCache(slugsToRevalidate);
    return updated;
  } catch (error: unknown) {
    if (uploaded) {
      await safeDeleteBlobs([uploaded.url]);
    }

    if (isUniqueConstraintError(error)) {
      throw new ConflictError("A collection with this slug already exists.");
    }

    throw error;
  }
}

export async function deleteCollection(id: string): Promise<void> {
  const collection = await getAdminCollectionById(id);
  const blobTargets = [
    collection.coverImageUrl,
    collection.coverBlobPathname,
    ...collection.photos.flatMap((photo) => [photo.imageUrl, photo.blobPathname]),
  ];

  await deleteCollectionRecord(id);
  await safeDeleteBlobs(blobTargets);
  revalidatePortfolioCache([collection.slug]);
}

export async function reorderCollections(
  orderedIds: string[],
): Promise<CollectionWithPhotoCount[]> {
  const collections = await getAdminCollections();
  assertCompleteReorder(
    collections.map((collection) => collection.id),
    orderedIds,
  );

  await reorderCollectionRecords(orderedIds);
  revalidatePortfolioCache(collections.map((collection) => collection.slug));
  return getAdminCollections();
}
