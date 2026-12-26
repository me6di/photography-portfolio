import Link from "next/link";
import { FadeImage } from "@/components/ui/FadeImage";

interface CollectionCardProps {
  title: string;
  slug: string;
  coverImageUrl: string;
  preloadCover?: boolean;
  eagerCover?: boolean;
}

export function CollectionCard({
  title,
  slug,
  coverImageUrl,
  preloadCover = false,
  eagerCover = false,
}: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${slug}`}
      className="group block overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent"
    >
      <article className="relative aspect-[4/5] overflow-hidden bg-bg-surface">
        <FadeImage
          src={coverImageUrl}
          alt={title}
          fill
          preload={preloadCover}
          loading={eagerCover && !preloadCover ? "eager" : undefined}
          sizes="(max-width: 767px) 100vw, 50vw"
          showSpinner
          imgClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute inset-0 z-[2] bg-overlay-card transition-colors duration-500 group-hover:bg-overlay-card-hover group-focus-visible:bg-overlay-card-hover" />
        <div className="collection-card-frost pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/5 bg-overlay-card-frost backdrop-blur-md transition-[background-color,backdrop-filter] duration-500 group-hover:bg-overlay-card-frost-hover group-hover:backdrop-blur-lg group-focus-visible:bg-overlay-card-frost-hover group-focus-visible:backdrop-blur-lg" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/5 bg-gradient-to-t from-overlay-card-scrim via-overlay-card-frost to-transparent transition-opacity duration-500 group-hover:from-overlay-card-scrim-hover group-focus-visible:from-overlay-card-scrim-hover" />
        <div className="absolute inset-x-0 bottom-0 z-[3] flex h-1/5 flex-col items-center justify-center px-4 text-center">
          <h3 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            {title}
          </h3>
          <p className="mt-2 translate-y-0 text-xs tracking-wide text-text-primary uppercase opacity-90 transition-all duration-500 md:[@media(hover:hover)]:translate-y-2 md:[@media(hover:hover)]:opacity-0 md:[@media(hover:hover)]:group-hover:translate-y-0 md:[@media(hover:hover)]:group-hover:opacity-100 md:[@media(hover:hover)]:group-focus-visible:translate-y-0 md:[@media(hover:hover)]:group-focus-visible:opacity-100">
            See more
          </p>
        </div>
      </article>
    </Link>
  );
}
