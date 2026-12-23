import type { Collection, Photo } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

const collectionOrderBy = [
  { order: "asc" as const },
  { createdAt: "asc" as const },
];

const photoOrderBy = [{ order: "asc" as const }, { createdAt: "asc" as const }];

export type CollectionWithPhotoCount = Collection & {
  _count: { photos: number };
};

export type CollectionWithPhotos = Collection & {
  photos: Photo[];
};

export interface CreateCollectionData {
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string;
  coverBlobPathname: string;
  coverWidth: number;
  coverHeight: number;
  isPublished: boolean;
}

export interface UpdateCollectionData {
  title?: string;
  slug?: string;
  description?: string | null;
  coverImageUrl?: string;
  coverBlobPathname?: string;
  coverWidth?: number;
  coverHeight?: number;
  isPublished?: boolean;
}

export async function findAllCollections(options?: {
  publishedOnly?: boolean;
}): Promise<CollectionWithPhotoCount[]> {
  return prisma.collection.findMany({
    where: options?.publishedOnly ? { isPublished: true } : undefined,
    orderBy: collectionOrderBy,
    include: {
      _count: {
        select: { photos: true },
      },
    },
  });
}

export async function findCollectionById(
  id: string,
): Promise<CollectionWithPhotos | null> {
  return prisma.collection.findUnique({
    where: { id },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function findCollectionBySlug(
  slug: string,
  options?: { publishedOnly?: boolean },
): Promise<CollectionWithPhotos | null> {
  return prisma.collection.findFirst({
    where: {
      slug,
      ...(options?.publishedOnly ? { isPublished: true } : {}),
    },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function slugExists(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const existing = await prisma.collection.findFirst({
    where: {
      slug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return existing !== null;
}

export async function createCollection(
  data: CreateCollectionData,
): Promise<CollectionWithPhotos> {
  const lastCollection = await prisma.collection.findFirst({
    orderBy: { order: "desc" },
    select: { order: true },
  });

  return prisma.collection.create({
    data: {
      title: data.title,
      slug: data.slug,
      description: data.description,
      coverImageUrl: data.coverImageUrl,
      coverBlobPathname: data.coverBlobPathname,
      coverWidth: data.coverWidth,
      coverHeight: data.coverHeight,
      isPublished: data.isPublished,
      order: (lastCollection?.order ?? -1) + 1,
    },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function updateCollection(
  id: string,
  data: UpdateCollectionData,
): Promise<CollectionWithPhotos> {
  return prisma.collection.update({
    where: { id },
    data,
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function deleteCollection(
  id: string,
): Promise<CollectionWithPhotos> {
  return prisma.collection.delete({
    where: { id },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function reorderCollections(orderedIds: string[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const collections = await tx.collection.findMany({
      select: { id: true },
    });

    const existingIds = new Set(collections.map((collection) => collection.id));

    if (
      collections.length !== orderedIds.length ||
      orderedIds.some((id) => !existingIds.has(id))
    ) {
      throw new Error("Collection reorder ids do not match existing collections.");
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        tx.collection.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );
  });
}
