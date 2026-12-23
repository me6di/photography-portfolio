import Image from "next/image";
import Link from "next/link";

interface CollectionCardProps {
  title: string;
  slug: string;
  coverImageUrl: string;
  photoCount: number;
  preloadCover?: boolean;
}

function formatPhotoCount(photoCount: number): string {
  return photoCount === 1 ? "1 photograph" : `${photoCount} photographs`;
}

export function CollectionCard({
  title,
  slug,
  coverImageUrl,
  photoCount,
  preloadCover = false,
}: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${slug}`}
      className="group block overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
    >
      <article className="relative aspect-[4/5] overflow-hidden bg-bg-surface">
        <Image
          src={coverImageUrl}
          alt={title}
          fill
          preload={preloadCover}
          sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-overlay-card transition-colors duration-300 group-hover:bg-overlay-card-hover group-focus-visible:bg-overlay-card-hover" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <h3 className="text-lg font-medium tracking-tight text-text-primary sm:text-xl">
            {title}
          </h3>
          <p className="mt-1 text-xs tracking-wide text-text-secondary uppercase">
            {formatPhotoCount(photoCount)}
          </p>
        </div>
      </article>
    </Link>
  );
}
