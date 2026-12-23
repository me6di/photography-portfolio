import type { Metadata } from "next";
import { BiographySection } from "@/components/portfolio/BiographySection";
import { CollectionCard } from "@/components/portfolio/CollectionCard";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import {
  FALLBACK_BIO_CONTENT,
  FALLBACK_BIO_TITLE,
  FALLBACK_SITE_SUBTITLE,
  FALLBACK_SITE_TITLE,
} from "@/lib/site";
import {
  getCachedPublicCollections,
  getCachedPublicProfile,
} from "@/server/cache/public-portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCachedPublicProfile();
  const title = profile?.siteTitle ?? FALLBACK_SITE_TITLE;
  const description = profile?.siteSubtitle ?? FALLBACK_SITE_SUBTITLE;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function HomePage() {
  const [collections, profile] = await Promise.all([
    getCachedPublicCollections(),
    getCachedPublicProfile(),
  ]);

  const siteTitle = profile?.siteTitle ?? FALLBACK_SITE_TITLE;
  const siteSubtitle = profile?.siteSubtitle ?? FALLBACK_SITE_SUBTITLE;

  return (
    <>
      <SiteHeader siteTitle={siteTitle} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
        <section className="max-w-3xl">
          <p className="text-xs tracking-wide text-text-muted uppercase">
            Fine art photography
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-accent-primary sm:text-4xl">
            {siteTitle}
          </h1>
          <p className="mt-3 text-base leading-normal text-text-secondary sm:text-lg">
            {siteSubtitle}
          </p>
        </section>

        <section
          id="collections"
          aria-labelledby="collections-heading"
          className="mt-12 scroll-mt-24 sm:mt-16"
        >
          <h2
            id="collections-heading"
            className="text-2xl font-medium tracking-tight text-accent-primary sm:text-3xl"
          >
            Collections
          </h2>

          {collections.length === 0 ? (
            <p className="mt-6 max-w-xl text-sm leading-normal text-text-secondary sm:text-base">
              No collections have been published yet. Please check back soon.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {collections.map((collection, index) => (
                <CollectionCard
                  key={collection.id}
                  title={collection.title}
                  slug={collection.slug}
                  coverImageUrl={collection.coverImageUrl}
                  photoCount={collection._count.photos}
                  preloadCover={index === 0}
                />
              ))}
            </div>
          )}
        </section>

        <div className="mt-16 sm:mt-20">
          <BiographySection
            bioTitle={profile?.bioTitle ?? FALLBACK_BIO_TITLE}
            bioContent={profile?.bioContent ?? FALLBACK_BIO_CONTENT}
            contactEmail={profile?.contactEmail ?? null}
            photos={
              profile?.photos.map((photo) => ({
                id: photo.id,
                imageUrl: photo.imageUrl,
                altText: photo.altText,
                width: photo.width,
                height: photo.height,
              })) ?? []
            }
          />
        </div>
      </main>
    </>
  );
}
