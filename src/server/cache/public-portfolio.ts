import { cacheLife, cacheTag } from "next/cache";
import {
  COLLECTIONS_CACHE_TAG,
  PORTFOLIO_CACHE_TAG,
  PROFILE_CACHE_TAG,
  collectionCacheTag,
} from "@/server/cache/revalidate";
import type { CollectionWithPhotoCount } from "@/server/repositories/collection.repository";
import type { CollectionWithPhotos } from "@/server/repositories/collection.repository";
import type { SiteProfileWithPhotos } from "@/server/repositories/profile.repository";
import {
  getPublicCollectionBySlugOrNull,
  getPublicCollections,
} from "@/server/services/collection.service";
import { getPublicProfileOrNull } from "@/server/services/profile.service";

export async function getCachedPublicCollections(): Promise<
  CollectionWithPhotoCount[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag(PORTFOLIO_CACHE_TAG, COLLECTIONS_CACHE_TAG);

  return getPublicCollections();
}

export async function getCachedPublicProfile(): Promise<SiteProfileWithPhotos | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PORTFOLIO_CACHE_TAG, PROFILE_CACHE_TAG);

  return getPublicProfileOrNull();
}

export async function getCachedCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  cacheTag(PORTFOLIO_CACHE_TAG);

  return new Date().getFullYear();
}

export async function getCachedPublicCollectionBySlug(
  slug: string,
): Promise<CollectionWithPhotos | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PORTFOLIO_CACHE_TAG,
    COLLECTIONS_CACHE_TAG,
    collectionCacheTag(slug),
  );

  return getPublicCollectionBySlugOrNull(slug);
}
