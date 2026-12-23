import { z } from "zod";

export const reorderIdsSchema = z
  .array(z.string().trim().min(1, "Each id must be a non-empty string."))
  .min(1, "orderedIds must contain at least one id.")
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "orderedIds must not contain duplicate values.",
  });

export const reorderBodySchema = z.object({
  orderedIds: reorderIdsSchema,
});

export type ReorderBody = z.infer<typeof reorderBodySchema>;

export function slugifyTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
