import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionGallery } from "@/components/portfolio/CollectionGallery";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { FALLBACK_SITE_SUBTITLE, FALLBACK_SITE_TITLE } from "@/lib/site";
import {
  getCachedPublicCollectionBySlug,
  getCachedPublicCollections,
  getCachedPublicProfile,
} from "@/server/cache/public-portfolio";

export const instant = false;

const PLACEHOLDER_COLLECTION_SLUG = "__placeholder__";

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const collections = await getCachedPublicCollections();

  if (collections.length === 0) {
    return [{ slug: PLACEHOLDER_COLLECTION_SLUG }];
  }

  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [collection, profile] = await Promise.all([
    getCachedPublicCollectionBySlug(slug),
    getCachedPublicProfile(),
  ]);

  if (!collection) {
    notFound();
  }

  const siteTitle = profile?.siteTitle ?? FALLBACK_SITE_TITLE;
  const description =
    collection.description?.trim() ||
    profile?.siteSubtitle ||
    FALLBACK_SITE_SUBTITLE;

  return {
    title: `${collection.title} · ${siteTitle}`,
    description,
    openGraph: {
      title: collection.title,
      description,
      type: "article",
      images: [
        {
          url: collection.coverImageUrl,
          width: collection.coverWidth,
          height: collection.coverHeight,
          alt: collection.title,
        },
      ],
    },
  };
}

export default async function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [collection, profile] = await Promise.all([
    getCachedPublicCollectionBySlug(slug),
    getCachedPublicProfile(),
  ]);

  if (!collection) {
    notFound();
  }

  const siteTitle = profile?.siteTitle ?? FALLBACK_SITE_TITLE;

  return (
    <>
      <SiteHeader siteTitle={siteTitle} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/#collections"
          className="w-fit text-sm tracking-wide text-text-secondary transition-colors hover:text-accent-hover"
        >
          Back to collections
        </Link>
        <h1 className="mt-6 text-3xl font-medium tracking-tight text-accent-primary sm:text-4xl">
          {collection.title}
        </h1>
        {collection.description ? (
          <p className="mt-4 max-w-3xl whitespace-pre-line text-base leading-normal text-text-secondary">
            {collection.description}
          </p>
        ) : null}
        <div className="mt-8 sm:mt-10">
          <CollectionGallery
            photos={collection.photos.map((photo) => ({
              id: photo.id,
              title: photo.title,
              description: photo.description,
              imageUrl: photo.imageUrl,
              width: photo.width,
              height: photo.height,
            }))}
          />
        </div>
      </main>
    </>
  );
}
