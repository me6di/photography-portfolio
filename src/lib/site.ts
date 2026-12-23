export const FALLBACK_SITE_TITLE = "Photography Portfolio";
export const FALLBACK_HEADER_TITLE = "Photography Portfolio";
export const FALLBACK_SITE_SUBTITLE =
  "A minimalist fine-art photography portfolio and academic CV.";
export const FALLBACK_BIO_TITLE = "About the photographer";
export const FALLBACK_BIO_CONTENT =
  "This portfolio presents a curated selection of fine-art photographs.";

export function getSiteUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredUrl) {
    return "http://localhost:3000";
  }

  return configuredUrl.replace(/\/$/, "");
}
