import type { Metadata } from "next";
import { BiographySection } from "@/components/portfolio/BiographySection";
import { CollectionCard } from "@/components/portfolio/CollectionCard";
import { PublicPageShell } from "@/components/portfolio/PublicPageShell";
import { FadeIn, Stagger, StaggerItem } from "@/components/ui/MotionPrimitives";
import {
  FALLBACK_BIO_CONTENT,
  FALLBACK_BIO_TITLE,
  FALLBACK_SITE_SUBTITLE,
  FALLBACK_SITE_TITLE,
} from "@/lib/site";
import {
  getCachedCopyrightYear,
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
  const [collections, profile, copyrightYear] = await Promise.all([
    getCachedPublicCollections(),
    getCachedPublicProfile(),
    getCachedCopyrightYear(),
  ]);

  const siteTitle = profile?.siteTitle ?? FALLBACK_SITE_TITLE;
  const siteSubtitle = profile?.siteSubtitle ?? FALLBACK_SITE_SUBTITLE;

  return (
    <PublicPageShell
      siteTitle={siteTitle}
      headerTitle={profile?.headerTitle}
      ownerName={profile?.ownerName}
      userAgreement={profile?.userAgreement}
      faviconUrl={profile?.faviconUrl}
      copyrightYear={copyrightYear}
    >
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
        <FadeIn>
          <section className="mx-auto -mx-2 max-w-5xl px-2 text-center sm:mx-auto sm:px-3">
            <h1 className="font-hero-script hero-title-glow max-w-full text-[clamp(1.7rem,7.9vw,2.45rem)] leading-tight font-bold whitespace-nowrap text-public-accent sm:text-4xl md:text-5xl lg:text-[3.4rem]">
              {siteTitle}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-normal text-text-secondary sm:text-lg">
              {siteSubtitle}
            </p>
          </section>
        </FadeIn>

        <section
          id="collections"
          aria-labelledby="collections-heading"
          className="mt-12 scroll-mt-28 sm:mt-16"
        >
          <FadeIn>
            <h2
              id="collections-heading"
              className="text-center text-2xl font-medium tracking-tight text-public-accent sm:text-3xl"
            >
              Collections
            </h2>
          </FadeIn>

          {collections.length === 0 ? (
            <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-normal text-text-secondary sm:text-base">
              No collections have been published yet. Please check back soon.
            </p>
          ) : (
            <Stagger className="mt-8 flex w-full flex-wrap justify-center gap-5 sm:gap-6">
              {collections.map((collection, index) => (
                <StaggerItem
                  key={collection.id}
                  className="w-full min-w-0 md:w-[calc(50%-0.75rem)] md:max-w-xl"
                >
                  <CollectionCard
                    title={collection.title}
                    slug={collection.slug}
                    coverImageUrl={collection.coverImageUrl}
                    preloadCover={index === 0}
                    eagerCover={index < 2}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </section>

        <FadeIn className="mt-16 sm:mt-20" delay={0.08}>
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
        </FadeIn>
      </main>
    </PublicPageShell>
  );
}
