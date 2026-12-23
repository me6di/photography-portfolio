import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteUrl } from "@/lib/site";
import {
  COLLECTIONS_CACHE_TAG,
  PORTFOLIO_CACHE_TAG,
  PROFILE_CACHE_TAG,
} from "@/server/cache/revalidate";
import {
  getCachedPublicCollections,
  getCachedPublicProfile,
} from "@/server/cache/public-portfolio";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(PORTFOLIO_CACHE_TAG, COLLECTIONS_CACHE_TAG, PROFILE_CACHE_TAG);

  const siteUrl = getSiteUrl();
  const [collections, profile] = await Promise.all([
    getCachedPublicCollections(),
    getCachedPublicProfile(),
  ]);

  return [
    {
      url: siteUrl,
      lastModified: profile?.updatedAt,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...collections.map((collection) => ({
      url: `${siteUrl}/collections/${collection.slug}`,
      lastModified: collection.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
