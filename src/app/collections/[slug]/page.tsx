import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionIntro } from "@/components/portfolio/CollectionIntro";
import { PublicPageShell } from "@/components/portfolio/PublicPageShell";
import { FALLBACK_SITE_SUBTITLE, FALLBACK_SITE_TITLE } from "@/lib/site";
import {
  getCachedCopyrightYear,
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
  const [collection, profile, copyrightYear] = await Promise.all([
    getCachedPublicCollectionBySlug(slug),
    getCachedPublicProfile(),
    getCachedCopyrightYear(),
  ]);

  if (!collection) {
    notFound();
  }

  return (
    <PublicPageShell
      siteTitle={profile?.siteTitle}
      headerTitle={profile?.headerTitle}
      ownerName={profile?.ownerName}
      userAgreement={profile?.userAgreement}
      faviconUrl={profile?.faviconUrl}
      copyrightYear={copyrightYear}
    >
      <main className="relative flex w-full flex-1 flex-col overflow-x-hidden">
        <CollectionIntro
          title={collection.title}
          description={collection.description}
          coverImageUrl={collection.coverImageUrl}
          photos={collection.photos.map((photo) => ({
            id: photo.id,
            title: photo.title,
            description: photo.description,
            imageUrl: photo.imageUrl,
            width: photo.width,
            height: photo.height,
          }))}
        />
      </main>
    </PublicPageShell>
  );
}
