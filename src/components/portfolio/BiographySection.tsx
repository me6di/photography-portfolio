import Image from "next/image";
import { CopyEmailButton } from "@/components/portfolio/CopyEmailButton";
import type { PublicProfilePhoto } from "@/components/portfolio/types";

interface BiographySectionProps {
  bioTitle: string;
  bioContent: string;
  contactEmail: string | null;
  photos: PublicProfilePhoto[];
}

function splitBioParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

export function BiographySection({
  bioTitle,
  bioContent,
  contactEmail,
  photos,
}: BiographySectionProps) {
  const paragraphs = splitBioParagraphs(bioContent);

  return (
    <section
      id="bio"
      aria-labelledby="bio-heading"
      className="scroll-mt-24 border-t border-border-subtle pt-12 sm:pt-16"
    >
      <h2
        id="bio-heading"
        className="text-2xl font-medium tracking-tight text-accent-primary sm:text-3xl"
      >
        {bioTitle}
      </h2>

      {photos.length > 0 ? (
        <div className="mt-8 flex gap-4 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="w-[min(16rem,80vw)] shrink-0 sm:w-auto sm:max-w-[18rem]"
            >
              <Image
                src={photo.imageUrl}
                alt={photo.altText || "Portrait of the photographer"}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 639px) 80vw, 18rem"
                className="h-auto w-full object-contain"
              />
            </figure>
          ))}
        </div>
      ) : null}

      <div className="mt-8 max-w-3xl space-y-4">
        {paragraphs.map((paragraph, index) => (
          <p
            key={`${index}-${paragraph.slice(0, 24)}`}
            className="whitespace-pre-line text-base leading-normal text-text-secondary"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {contactEmail ? (
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={`mailto:${contactEmail}`}
            className="break-all text-base text-text-primary underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-hover"
          >
            {contactEmail}
          </a>
          <CopyEmailButton email={contactEmail} />
        </div>
      ) : null}
    </section>
  );
}
