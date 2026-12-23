import { z } from "zod";

export const updateProfileSchema = z.object({
  siteTitle: z
    .string()
    .trim()
    .min(1, "Site title is required.")
    .max(120, "Site title must be at most 120 characters."),
  headerTitle: z
    .string()
    .trim()
    .max(120, "Header title must be at most 120 characters."),
  siteSubtitle: z
    .string()
    .trim()
    .min(1, "Site subtitle is required.")
    .max(200, "Site subtitle must be at most 200 characters."),
  ownerName: z
    .string()
    .trim()
    .max(120, "Owner name must be at most 120 characters."),
  userAgreement: z
    .string()
    .max(8000, "User agreement must be at most 8000 characters.")
    .optional()
    .transform((value) => value?.trim() ?? ""),
  bioTitle: z
    .string()
    .trim()
    .min(1, "Bio title is required.")
    .max(120, "Bio title must be at most 120 characters."),
  bioContent: z
    .string()
    .trim()
    .min(1, "Bio content is required.")
    .max(8000, "Bio content must be at most 8000 characters."),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Contact email must be a valid email address.")),
});

export const profilePhotoMetadataSchema = z.object({
  altText: z
    .string()
    .trim()
    .max(200, "Alt text must be at most 200 characters.")
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ProfilePhotoMetadataInput = z.infer<
  typeof profilePhotoMetadataSchema
>;
