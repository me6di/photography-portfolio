import {
  revalidatePortfolioCache,
} from "@/server/cache/revalidate";
import { NotFoundError, ValidationError } from "@/server/http/response";
import {
  createProfilePhoto,
  deleteProfilePhoto as deleteProfilePhotoRecord,
  findProfilePhotoById,
  getProfileWithPhotos,
  reorderProfilePhotos as reorderProfilePhotoRecords,
  updateProfile as updateProfileRecord,
  updateProfileFavicon as updateProfileFaviconRecord,
  type SiteProfileWithPhotos,
} from "@/server/repositories/profile.repository";
import {
  safeDeleteBlobs,
  uploadValidatedImage,
} from "@/server/storage/blob";
import type { UpdateProfileInput } from "@/server/validators/profile.validator";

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

async function requireProfile(): Promise<SiteProfileWithPhotos> {
  const profile = await getProfileWithPhotos();

  if (!profile) {
    throw new NotFoundError("Site profile was not found.");
  }

  return profile;
}

export async function getPublicProfile(): Promise<SiteProfileWithPhotos> {
  return requireProfile();
}

export async function getPublicProfileOrNull(): Promise<SiteProfileWithPhotos | null> {
  return getProfileWithPhotos();
}

export async function getAdminProfile(): Promise<SiteProfileWithPhotos> {
  return requireProfile();
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<SiteProfileWithPhotos> {
  await requireProfile();
  const profile = await updateProfileRecord(input);
  revalidatePortfolioCache();
  return profile;
}

function collectFaviconBlobTargets(profile: SiteProfileWithPhotos): string[] {
  return [profile.faviconUrl, profile.faviconBlobPathname].filter(
    (value): value is string => Boolean(value && value.trim().length > 0),
  );
}

export async function uploadProfileFavicon(
  file: File,
): Promise<SiteProfileWithPhotos> {
  const profile = await requireProfile();
  const uploaded = await uploadValidatedImage(file, "profile");

  try {
    const updated = await updateProfileFaviconRecord({
      faviconUrl: uploaded.url,
      faviconBlobPathname: uploaded.pathname,
    });

    const previousTargets = collectFaviconBlobTargets(profile).filter(
      (target) => target !== uploaded.url && target !== uploaded.pathname,
    );
    await safeDeleteBlobs(previousTargets);
    revalidatePortfolioCache();
    return updated;
  } catch (error: unknown) {
    await safeDeleteBlobs([uploaded.url, uploaded.pathname]);
    throw error;
  }
}

export async function deleteProfileFavicon(): Promise<SiteProfileWithPhotos> {
  const profile = await requireProfile();
  const previousTargets = collectFaviconBlobTargets(profile);

  const updated = await updateProfileFaviconRecord({
    faviconUrl: null,
    faviconBlobPathname: null,
  });

  await safeDeleteBlobs(previousTargets);
  revalidatePortfolioCache();
  return updated;
}

export async function addProfilePhoto(
  file: File,
  altText?: string,
): Promise<SiteProfileWithPhotos> {
  await requireProfile();

  const uploaded = await uploadValidatedImage(file, "profile");

  try {
    await createProfilePhoto({
      imageUrl: uploaded.url,
      blobPathname: uploaded.pathname,
      altText: altText?.trim() ?? "",
      width: uploaded.width,
      height: uploaded.height,
    });
  } catch (error: unknown) {
    await safeDeleteBlobs([uploaded.url]);
    throw error;
  }

  revalidatePortfolioCache();
  return requireProfile();
}

export async function deleteProfilePhoto(id: string): Promise<void> {
  const photo = await findProfilePhotoById(id);

  if (!photo) {
    throw new NotFoundError("Profile photo was not found.");
  }

  await deleteProfilePhotoRecord(id);
  await safeDeleteBlobs([photo.imageUrl, photo.blobPathname]);
  revalidatePortfolioCache();
}

export async function reorderProfilePhotos(
  orderedIds: string[],
): Promise<SiteProfileWithPhotos> {
  const profile = await requireProfile();
  assertCompleteReorder(
    profile.photos.map((photo) => photo.id),
    orderedIds,
  );

  await reorderProfilePhotoRecords(orderedIds);
  revalidatePortfolioCache();
  return requireProfile();
}
