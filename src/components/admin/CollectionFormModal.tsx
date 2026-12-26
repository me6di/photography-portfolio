"use client";

import { useState, type FormEvent } from "react";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminPendingLabel } from "@/components/admin/AdminPendingLabel";
import { ImageFileField } from "@/components/admin/ImageFileField";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import type {
  AdminCollectionDetail,
  AdminCollectionListItem,
} from "@/components/admin/types";

interface CollectionFormModalProps {
  collection?: AdminCollectionListItem | null;
  onClose: () => void;
  onSaved: () => void;
}

export function CollectionFormModal({
  collection = null,
  onClose,
  onSaved,
}: CollectionFormModalProps) {
  const isEditing = collection !== null;
  const [title, setTitle] = useState(collection?.title ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [description, setDescription] = useState(collection?.description ?? "");
  const [isPublished, setIsPublished] = useState(collection?.isPublished ?? true);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (!isEditing && !coverFile) {
      setCoverError("A cover image is required.");
      return;
    }

    if (coverError) {
      return;
    }

    setPending(true);

    try {
      if (isEditing && collection) {
        if (coverFile) {
          const formData = new FormData();
          formData.set("title", title.trim());
          formData.set("slug", slug.trim());
          formData.set("description", description);
          formData.set("isPublished", isPublished ? "true" : "false");
          formData.set("cover", coverFile);

          await adminRequest<AdminCollectionDetail>(
            `/api/admin/collections/${collection.id}`,
            {
              method: "PATCH",
              body: formData,
            },
          );
        } else {
          await adminRequest<AdminCollectionDetail>(
            `/api/admin/collections/${collection.id}`,
            {
              method: "PATCH",
              body: JSON.stringify({
                title: title.trim(),
                slug: slug.trim() || undefined,
                description: description.trim() === "" ? null : description.trim(),
                isPublished,
              }),
            },
          );
        }
      } else if (coverFile) {
        const formData = new FormData();
        formData.set("title", title.trim());
        if (slug.trim()) {
          formData.set("slug", slug.trim());
        }
        if (description.trim()) {
          formData.set("description", description.trim());
        }
        formData.set("isPublished", isPublished ? "true" : "false");
        formData.set("cover", coverFile);

        await adminRequest<AdminCollectionDetail>("/api/admin/collections", {
          method: "POST",
          body: formData,
        });
      }

      onSaved();
    } catch (submitError: unknown) {
      setError(getUnknownErrorMessage(submitError));
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminModal
      title={isEditing ? "Edit collection" : "New collection"}
      onClose={pending ? () => undefined : onClose}
    >
      <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
        <div className="flex flex-col gap-2">
          <label htmlFor="collection-title" className="text-sm text-text-secondary">
            Title *
          </label>
          <input
            id="collection-title"
            required
            maxLength={120}
            value={title}
            disabled={pending}
            onChange={(event) => setTitle(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="collection-slug" className="text-sm text-text-secondary">
            Slug
          </label>
          <input
            id="collection-slug"
            maxLength={120}
            value={slug}
            disabled={pending}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="Generated from the title if left blank"
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus-visible:border-accent-primary"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="collection-description" className="text-sm text-text-secondary">
            Description
          </label>
          <textarea
            id="collection-description"
            rows={4}
            maxLength={2000}
            value={description}
            disabled={pending}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>

        <label className="inline-flex min-h-11 items-center gap-3 text-sm text-text-primary">
          <input
            type="checkbox"
            checked={isPublished}
            disabled={pending}
            onChange={(event) => setIsPublished(event.target.checked)}
            className="size-4 accent-accent-primary"
          />
          Published
        </label>

        <ImageFileField
          id="collection-cover"
          label="Cover image"
          required={!isEditing}
          disabled={pending}
          file={coverFile}
          existingImageUrl={collection?.coverImageUrl ?? null}
          existingImageAlt={collection ? `${collection.title} cover` : "Current cover"}
          error={coverError}
          onFileChange={(file, nextError) => {
            setCoverFile(file);
            setCoverError(nextError);
          }}
        />

        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated px-4 text-sm text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-4 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
          >
            <AdminPendingLabel
              pending={pending}
              pendingLabel="Saving…"
              idleLabel={isEditing ? "Save changes" : "Create collection"}
            />
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
