import Link from "next/link";
import { FadeImage } from "@/components/ui/FadeImage";

interface CollectionCardProps {
  title: string;
  slug: string;
  coverImageUrl: string;
  preloadCover?: boolean;
}

export function CollectionCard({
  title,
  slug,
  coverImageUrl,
  preloadCover = false,
}: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${slug}`}
      className="group block overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
    >
      <article className="relative aspect-[4/5] overflow-hidden bg-bg-surface">
        <FadeImage
          src={coverImageUrl}
          alt={title}
          fill
          preload={preloadCover}
          sizes="(max-width: 767px) 100vw, 50vw"
          imgClassName="object-cover transition-[filter,transform,opacity] duration-500 ease-out group-hover:scale-[1.03] group-hover:blur-[3px] group-focus-visible:scale-[1.03] group-focus-visible:blur-[3px] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:blur-none"
        />
        <div className="absolute inset-0 bg-overlay-card transition-colors duration-500 group-hover:bg-overlay-card-hover group-focus-visible:bg-overlay-card-hover" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <h3 className="text-lg font-medium tracking-tight text-text-primary/80 transition-colors duration-500 group-hover:text-text-primary group-focus-visible:text-text-primary sm:text-xl">
            {title}
          </h3>
          <p className="mt-3 translate-y-0 text-xs tracking-wide text-text-primary uppercase opacity-80 transition-all duration-500 md:[@media(hover:hover)]:translate-y-2 md:[@media(hover:hover)]:opacity-0 md:[@media(hover:hover)]:group-hover:translate-y-0 md:[@media(hover:hover)]:group-hover:opacity-100 md:[@media(hover:hover)]:group-focus-visible:translate-y-0 md:[@media(hover:hover)]:group-focus-visible:opacity-100">
            See more
          </p>
        </div>
      </article>
    </Link>
  );
}
