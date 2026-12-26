"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminModal } from "@/components/admin/AdminModal";
import {
  AdminLoadingState,
  AdminPendingLabel,
} from "@/components/admin/AdminPendingLabel";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { FadeImage } from "@/components/ui/FadeImage";
import { Spinner } from "@/components/ui/Spinner";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import {
  ALLOWED_IMAGE_ACCEPT,
  IMAGE_UPLOAD_GUIDANCE,
  validateClientImageFile,
} from "@/components/admin/image-file";
import { moveItem } from "@/components/admin/reorder";
import type {
  AdminCollectionDetail,
  AdminPhoto,
} from "@/components/admin/types";

interface CollectionPhotosDrawerProps {
  collectionId: string;
  collectionTitle: string;
  onClose: () => void;
  onChanged: () => void;
}

interface PhotoDraft {
  title: string;
  description: string;
}

export function CollectionPhotosDrawer({
  collectionId,
  collectionTitle,
  onClose,
  onChanged,
}: CollectionPhotosDrawerProps) {
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [drafts, setDrafts] = useState<Record<string, PhotoDraft>>({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<AdminPhoto | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const applyPhotos = useCallback((nextPhotos: AdminPhoto[]): void => {
    setPhotos(nextPhotos);
    setDrafts(
      Object.fromEntries(
        nextPhotos.map((photo) => [
          photo.id,
          {
            title: photo.title,
            description: photo.description ?? "",
          },
        ]),
      ),
    );
  }, []);

  const loadPhotos = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const collection = await adminRequest<AdminCollectionDetail>(
        `/api/admin/collections/${collectionId}`,
      );
      applyPhotos(collection.photos);
    } catch (loadError: unknown) {
      setError(getUnknownErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [applyPhotos, collectionId]);

  useEffect(() => {
    let cancelled = false;

    void adminRequest<AdminCollectionDetail>(
      `/api/admin/collections/${collectionId}`,
    )
      .then((collection) => {
        if (!cancelled) {
          applyPhotos(collection.photos);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(getUnknownErrorMessage(loadError));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applyPhotos, collectionId]);

  async function handleUpload(fileList: FileList | null): Promise<void> {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const files = Array.from(fileList);
    setError(null);
    setUploading(true);

    try {
      for (const [index, file] of files.entries()) {
        const validationError = validateClientImageFile(file);

        if (validationError) {
          throw new Error(`${file.name}: ${validationError}`);
        }

        setUploadStatus(`Uploading ${index + 1} of ${files.length}…`);
        const formData = new FormData();
        formData.set("file", file);
        await adminRequest<AdminPhoto>(
          `/api/admin/collections/${collectionId}/photos`,
          {
            method: "POST",
            body: formData,
          },
        );
      }

      await loadPhotos();
      onChanged();
    } catch (uploadError: unknown) {
      setError(getUnknownErrorMessage(uploadError));
    } finally {
      setUploading(false);
      setUploadStatus(null);
    }
  }

  async function handleSavePhoto(photo: AdminPhoto): Promise<void> {
    const draft = drafts[photo.id];

    if (!draft) {
      return;
    }

    setBusyPhotoId(photo.id);
    setError(null);

    try {
      const updated = await adminRequest<AdminPhoto>(
        `/api/admin/photos/${photo.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            title: draft.title.trim(),
            description:
              draft.description.trim() === "" ? null : draft.description.trim(),
          }),
        },
      );

      setPhotos((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setDrafts((current) => ({
        ...current,
        [updated.id]: {
          title: updated.title,
          description: updated.description ?? "",
        },
      }));
      onChanged();
    } catch (saveError: unknown) {
      setError(getUnknownErrorMessage(saveError));
    } finally {
      setBusyPhotoId(null);
    }
  }

  async function handleReorder(index: number, direction: -1 | 1): Promise<void> {
    const nextPhotos = moveItem(photos, index, direction);

    if (!nextPhotos) {
      return;
    }

    setReordering(true);
    setError(null);

    try {
      const reordered = await adminRequest<AdminPhoto[]>(
        `/api/admin/collections/${collectionId}/photos/reorder`,
        {
          method: "PUT",
          body: JSON.stringify({
            orderedIds: nextPhotos.map((photo) => photo.id),
          }),
        },
      );
      setPhotos(reordered);
      onChanged();
    } catch (reorderError: unknown) {
      setError(getUnknownErrorMessage(reorderError));
    } finally {
      setReordering(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!photoToDelete) {
      return;
    }

    setDeletePending(true);
    setDeleteError(null);

    try {
      await adminRequest<{ deleted: true }>(
        `/api/admin/photos/${photoToDelete.id}`,
        { method: "DELETE" },
      );
      setPhotoToDelete(null);
      await loadPhotos();
      onChanged();
    } catch (deleteFailure: unknown) {
      setDeleteError(getUnknownErrorMessage(deleteFailure));
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <>
      <AdminModal
        title={`Photos · ${collectionTitle}`}
        onClose={uploading || reordering ? () => undefined : onClose}
        wide
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="collection-photo-upload" className="text-sm text-text-secondary">
              Upload photographs
            </label>
            <input
              id="collection-photo-upload"
              type="file"
              accept={ALLOWED_IMAGE_ACCEPT}
              multiple
              disabled={uploading}
              onChange={(event) => {
                void handleUpload(event.target.files);
                event.target.value = "";
              }}
              className="block w-full min-w-0 text-sm text-text-secondary file:mr-3 file:inline-flex file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-bg-elevated file:px-3 file:text-sm file:text-text-primary"
            />
            <p className="text-xs leading-normal text-text-muted">
              {IMAGE_UPLOAD_GUIDANCE}
            </p>
            {uploadStatus ? (
              <p
                className="inline-flex items-center gap-2 text-sm text-text-secondary"
                role="status"
              >
                <Spinner tone="admin" size="sm" />
                {uploadStatus}
              </p>
            ) : null}
          </div>

          {error ? (
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
          ) : null}

          {reordering ? (
            <p
              className="inline-flex items-center gap-2 text-sm text-text-secondary"
              role="status"
            >
              <Spinner tone="admin" size="sm" />
              Updating photograph order…
            </p>
          ) : null}

          {loading ? (
            <AdminLoadingState label="Loading photographs…" />
          ) : photos.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No photographs in this collection yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {photos.map((photo, index) => {
                const draft = drafts[photo.id] ?? {
                  title: photo.title,
                  description: photo.description ?? "",
                };
                const busy = busyPhotoId === photo.id || reordering;

                return (
                  <li
                    key={photo.id}
                    className="rounded-md border border-border-subtle bg-bg-elevated p-3"
                  >
                    <div className="overflow-hidden rounded-md bg-bg-base">
                      <FadeImage
                        src={photo.imageUrl}
                        alt={photo.title}
                        width={photo.width}
                        height={photo.height}
                        showSpinner
                        spinnerTone="admin"
                        imgClassName="mx-auto h-auto w-full max-w-full object-contain"
                      />
                    </div>

                    <div className="mt-3 flex flex-col gap-3">
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor={`photo-title-${photo.id}`}
                          className="text-sm text-text-secondary"
                        >
                          Title
                        </label>
                        <input
                          id={`photo-title-${photo.id}`}
                          value={draft.title}
                          maxLength={160}
                          disabled={busy}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [photo.id]: {
                                ...draft,
                                title: event.target.value,
                              },
                            }))
                          }
                          className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor={`photo-description-${photo.id}`}
                          className="text-sm text-text-secondary"
                        >
                          Description
                        </label>
                        <textarea
                          id={`photo-description-${photo.id}`}
                          rows={3}
                          maxLength={1000}
                          value={draft.description}
                          disabled={busy}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [photo.id]: {
                                ...draft,
                                description: event.target.value,
                              },
                            }))
                          }
                          className="w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSavePhoto(photo)}
                        disabled={busy}
                        className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-3 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
                      >
                        <AdminPendingLabel
                          pending={busyPhotoId === photo.id}
                          pendingLabel="Saving…"
                          idleLabel="Save"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReorder(index, -1)}
                        disabled={busy || index === 0}
                        aria-label={`Move ${photo.title} up`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-subtle text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-40"
                      >
                        <ChevronUp aria-hidden="true" className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReorder(index, 1)}
                        disabled={busy || index === photos.length - 1}
                        aria-label={`Move ${photo.title} down`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-subtle text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-40"
                      >
                        <ChevronDown aria-hidden="true" className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setPhotoToDelete(photo);
                        }}
                        disabled={busy}
                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle px-3 text-sm text-danger transition-colors hover:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </AdminModal>

      {photoToDelete ? (
        <ConfirmDialog
          title="Delete photograph"
          message={`Delete “${photoToDelete.title}”? This cannot be undone.`}
          confirmLabel="Delete photograph"
          pending={deletePending}
          error={deleteError}
          onConfirm={() => void handleDelete()}
          onCancel={() => {
            if (!deletePending) {
              setPhotoToDelete(null);
            }
          }}
        />
      ) : null}
    </>
  );
}
