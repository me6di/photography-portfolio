import { CopyEmailButton } from "@/components/portfolio/CopyEmailButton";
import type { PublicProfilePhoto } from "@/components/portfolio/types";
import { FadeImage } from "@/components/ui/FadeImage";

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
      className="scroll-mt-28 border-t border-border-subtle pt-12 text-center sm:pt-16"
    >
      <h2
        id="bio-heading"
        className="mx-auto max-w-2xl text-2xl font-medium tracking-tight text-public-accent sm:text-3xl"
      >
        {bioTitle}
      </h2>

      {photos.length > 0 ? (
        <div className="mt-8 flex justify-center gap-4 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="w-[min(16rem,80vw)] shrink-0 sm:w-auto sm:max-w-[18rem]"
            >
              <FadeImage
                src={photo.imageUrl}
                alt={photo.altText || "Portrait of the photographer"}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 639px) 80vw, 18rem"
                showSpinner
                imgClassName="h-auto w-full object-contain"
              />
            </figure>
          ))}
        </div>
      ) : null}

      <div className="mx-auto mt-8 max-w-2xl space-y-4">
        {paragraphs.map((paragraph, index) => (
          <p
            key={`${index}-${paragraph.slice(0, 24)}`}
            className="hyphens-auto whitespace-pre-line text-justify text-base leading-normal text-text-secondary"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {contactEmail ? (
        <div className="mt-8 flex items-center justify-center gap-1">
          <a
            href={`mailto:${contactEmail}`}
            className="break-all text-base text-text-primary underline decoration-border-strong underline-offset-4 transition-colors hover:text-public-accent-hover"
          >
            {contactEmail}
          </a>
          <CopyEmailButton email={contactEmail} />
        </div>
      ) : null}
    </section>
  );
}
