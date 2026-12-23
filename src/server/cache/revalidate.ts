import { revalidatePath, revalidateTag } from "next/cache";

export const PORTFOLIO_CACHE_TAG = "portfolio";
export const PROFILE_CACHE_TAG = "profile";
export const COLLECTIONS_CACHE_TAG = "collections";

export function collectionCacheTag(slug: string): string {
  return `collection:${slug}`;
}

const IMMEDIATE_EXPIRE = { expire: 0 } as const;

export function revalidatePortfolioCache(collectionSlugs?: string[]): void {
  revalidatePath("/");
  revalidatePath("/", "layout");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/sitemap.xml");

  revalidateTag(PORTFOLIO_CACHE_TAG, IMMEDIATE_EXPIRE);
  revalidateTag(PROFILE_CACHE_TAG, IMMEDIATE_EXPIRE);
  revalidateTag(COLLECTIONS_CACHE_TAG, IMMEDIATE_EXPIRE);

  if (!collectionSlugs) {
    return;
  }

  const uniqueSlugs = new Set(
    collectionSlugs.filter((slug) => slug.trim().length > 0),
  );

  for (const slug of uniqueSlugs) {
    revalidatePath(`/collections/${slug}`);
    revalidateTag(collectionCacheTag(slug), IMMEDIATE_EXPIRE);
  }
}
