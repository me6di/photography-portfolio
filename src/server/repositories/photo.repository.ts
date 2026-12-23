import type { Photo } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

const photoOrderBy = [{ order: "asc" as const }, { createdAt: "asc" as const }];

export interface CreatePhotoData {
  collectionId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  blobPathname: string;
  width: number;
  height: number;
}

export interface UpdatePhotoData {
  title?: string;
  description?: string | null;
}

export async function findPhotoById(id: string): Promise<Photo | null> {
  return prisma.photo.findUnique({
    where: { id },
  });
}

export async function findPhotosByCollectionId(
  collectionId: string,
): Promise<Photo[]> {
  return prisma.photo.findMany({
    where: { collectionId },
    orderBy: photoOrderBy,
  });
}

export async function createPhoto(data: CreatePhotoData): Promise<Photo> {
  const lastPhoto = await prisma.photo.findFirst({
    where: { collectionId: data.collectionId },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  return prisma.photo.create({
    data: {
      collectionId: data.collectionId,
      title: data.title,
      description: data.description,
      imageUrl: data.imageUrl,
      blobPathname: data.blobPathname,
      width: data.width,
      height: data.height,
      order: (lastPhoto?.order ?? -1) + 1,
    },
  });
}

export async function updatePhoto(
  id: string,
  data: UpdatePhotoData,
): Promise<Photo> {
  return prisma.photo.update({
    where: { id },
    data,
  });
}

export async function deletePhoto(id: string): Promise<Photo> {
  return prisma.photo.delete({
    where: { id },
  });
}

export async function reorderPhotos(
  collectionId: string,
  orderedIds: string[],
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const photos = await tx.photo.findMany({
      where: { collectionId },
      select: { id: true },
    });

    const existingIds = new Set(photos.map((photo) => photo.id));

    if (
      photos.length !== orderedIds.length ||
      orderedIds.some((id) => !existingIds.has(id))
    ) {
      throw new Error(
        "Photo reorder ids must belong to the collection and match existing photos.",
      );
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        tx.photo.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );
  });
}
