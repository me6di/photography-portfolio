import type { ProfilePhoto, SiteProfile } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

const PROFILE_ID = "main";

const photoOrderBy = [{ order: "asc" as const }, { createdAt: "asc" as const }];

export type SiteProfileWithPhotos = SiteProfile & {
  photos: ProfilePhoto[];
};

export interface UpdateProfileData {
  siteTitle: string;
  headerTitle: string;
  siteSubtitle: string;
  ownerName: string;
  userAgreement: string;
  bioTitle: string;
  bioContent: string;
  contactEmail: string;
}

export interface UpdateProfileFaviconData {
  faviconUrl: string | null;
  faviconBlobPathname: string | null;
}

export interface CreateProfilePhotoData {
  imageUrl: string;
  blobPathname: string;
  altText: string;
  width: number;
  height: number;
}

export async function getProfileWithPhotos(): Promise<SiteProfileWithPhotos | null> {
  return prisma.siteProfile.findUnique({
    where: { id: PROFILE_ID },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function updateProfile(
  data: UpdateProfileData,
): Promise<SiteProfileWithPhotos> {
  return prisma.siteProfile.update({
    where: { id: PROFILE_ID },
    data,
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function updateProfileFavicon(
  data: UpdateProfileFaviconData,
): Promise<SiteProfileWithPhotos> {
  return prisma.siteProfile.update({
    where: { id: PROFILE_ID },
    data: {
      faviconUrl: data.faviconUrl,
      faviconBlobPathname: data.faviconBlobPathname,
    },
    include: {
      photos: {
        orderBy: photoOrderBy,
      },
    },
  });
}

export async function createProfilePhoto(
  data: CreateProfilePhotoData,
): Promise<ProfilePhoto> {
  const lastPhoto = await prisma.profilePhoto.findFirst({
    where: { profileId: PROFILE_ID },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  return prisma.profilePhoto.create({
    data: {
      profileId: PROFILE_ID,
      imageUrl: data.imageUrl,
      blobPathname: data.blobPathname,
      altText: data.altText,
      width: data.width,
      height: data.height,
      order: (lastPhoto?.order ?? -1) + 1,
    },
  });
}

export async function findProfilePhotoById(
  id: string,
): Promise<ProfilePhoto | null> {
  return prisma.profilePhoto.findUnique({
    where: { id },
  });
}

export async function deleteProfilePhoto(id: string): Promise<ProfilePhoto> {
  return prisma.profilePhoto.delete({
    where: { id },
  });
}

export async function reorderProfilePhotos(
  orderedIds: string[],
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const photos = await tx.profilePhoto.findMany({
      where: { profileId: PROFILE_ID },
      select: { id: true },
    });

    const existingIds = new Set(photos.map((photo) => photo.id));

    if (
      photos.length !== orderedIds.length ||
      orderedIds.some((id) => !existingIds.has(id))
    ) {
      throw new Error("Profile photo reorder ids do not match existing photos.");
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        tx.profilePhoto.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );
  });
}
