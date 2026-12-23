import { z } from "zod";
import { env } from "@/server/config/env";

export const COLLECTION_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const RESERVED_SLUGS = new Set([
  "api",
  "collections",
  "admin",
  "login",
  "sitemap.xml",
  "robots.txt",
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug) || slug === env.ADMIN_SECRET_PATH;
}

const optionalSlugSchema = z
  .string()
  .trim()
  .regex(
    COLLECTION_SLUG_PATTERN,
    "Slug must contain only lowercase letters, numbers, and hyphens.",
  )
  .refine((slug) => !isReservedSlug(slug), {
    message: "This slug is reserved.",
  })
  .optional();

const optionalDescriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description must be at most 2000 characters.")
  .optional();

export const createCollectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(120, "Title must be at most 120 characters."),
  slug: optionalSlugSchema,
  description: optionalDescriptionSchema,
  isPublished: z.boolean().optional(),
});

export const updateCollectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(120, "Title must be at most 120 characters.")
    .optional(),
  slug: optionalSlugSchema,
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters.")
    .nullable()
    .optional(),
  isPublished: z.boolean().optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
