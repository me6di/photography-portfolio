import { z } from "zod";

const photoTitleSchema = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(160, "Title must be at most 160 characters.");

const photoDescriptionSchema = z
  .string()
  .trim()
  .max(1000, "Description must be at most 1000 characters.");

export const createPhotoMetadataSchema = z.object({
  title: photoTitleSchema.optional(),
  description: photoDescriptionSchema.optional(),
});

export const updatePhotoSchema = z
  .object({
    title: photoTitleSchema.optional(),
    description: photoDescriptionSchema.nullable().optional(),
  })
  .refine(
    (value) => value.title !== undefined || value.description !== undefined,
    {
      message: "At least one photo field must be provided.",
    },
  );

export type CreatePhotoMetadataInput = z.infer<typeof createPhotoMetadataSchema>;
export type UpdatePhotoInput = z.infer<typeof updatePhotoSchema>;
