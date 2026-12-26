"use client";

import { useEffect, useState } from "react";
import { FadeImage } from "@/components/ui/FadeImage";
import {
  ALLOWED_IMAGE_ACCEPT,
  IMAGE_UPLOAD_GUIDANCE,
  formatFileSize,
  validateClientImageFile,
} from "@/components/admin/image-file";

interface ImageFileFieldProps {
  id: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  file: File | null;
  existingImageUrl?: string | null;
  existingImageAlt?: string;
  error?: string | null;
  onFileChange: (file: File | null, error: string | null) => void;
}

export function ImageFileField({
  id,
  label,
  required = false,
  disabled = false,
  file,
  existingImageUrl = null,
  existingImageAlt = "Current image",
  error = null,
  onFileChange,
}: ImageFileFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const displayUrl = file ? previewUrl : existingImageUrl;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-text-secondary">
        {label}
        {required ? " *" : ""}
      </label>
      <input
        id={id}
        type="file"
        accept={ALLOWED_IMAGE_ACCEPT}
        required={required && !existingImageUrl}
        disabled={disabled}
        onChange={(event) => {
          const nextFile = event.target.files?.[0] ?? null;

          if (!nextFile) {
            setPreviewUrl(null);
            onFileChange(null, required && !existingImageUrl ? "An image is required." : null);
            return;
          }

          const validationError = validateClientImageFile(nextFile);
          onFileChange(validationError ? null : nextFile, validationError);
          if (validationError) {
            setPreviewUrl(null);
            event.target.value = "";
            return;
          }

          setPreviewUrl(URL.createObjectURL(nextFile));
        }}
        className="block w-full min-w-0 text-sm text-text-secondary file:mr-3 file:inline-flex file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-bg-elevated file:px-3 file:text-sm file:text-text-primary"
      />
      <p className="text-xs leading-normal text-text-muted">{IMAGE_UPLOAD_GUIDANCE}</p>
      {file ? (
        <p className="text-xs text-text-secondary">
          Selected: {file.name} ({formatFileSize(file.size)})
        </p>
      ) : null}
      {displayUrl ? (
        <div className="overflow-hidden rounded-md border border-border-subtle bg-bg-base">
          {previewUrl ? (
            // Local object URLs are not valid next/image sources.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selected image preview"
              className="mx-auto max-h-56 w-auto max-w-full object-contain"
            />
          ) : existingImageUrl ? (
            <FadeImage
              src={existingImageUrl}
              alt={existingImageAlt}
              width={640}
              height={480}
              showSpinner
              spinnerTone="admin"
              imgClassName="mx-auto max-h-56 w-auto max-w-full object-contain"
            />
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
