"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminLoadingState } from "@/components/admin/AdminPendingLabel";
import { CollectionFormModal } from "@/components/admin/CollectionFormModal";
import { CollectionPhotosDrawer } from "@/components/admin/CollectionPhotosDrawer";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { FadeImage } from "@/components/ui/FadeImage";
import { Spinner } from "@/components/ui/Spinner";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import { moveItem } from "@/components/admin/reorder";
import type { AdminCollectionListItem } from "@/components/admin/types";

export function CollectionsTab() {
  const [collections, setCollections] = useState<AdminCollectionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [formCollection, setFormCollection] = useState<
    AdminCollectionListItem | null | undefined
  >(undefined);
  const [photosCollection, setPhotosCollection] =
    useState<AdminCollectionListItem | null>(null);
  const [collectionToDelete, setCollectionToDelete] =
    useState<AdminCollectionListItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadCollections = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const data = await adminRequest<AdminCollectionListItem[]>(
        "/api/admin/collections",
      );
      setCollections(data);
    } catch (loadError: unknown) {
      setError(getUnknownErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void adminRequest<AdminCollectionListItem[]>("/api/admin/collections")
      .then((data) => {
        if (!cancelled) {
          setCollections(data);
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
  }, []);

  async function handleReorder(index: number, direction: -1 | 1): Promise<void> {
    const nextCollections = moveItem(collections, index, direction);

    if (!nextCollections) {
      return;
    }

    setReordering(true);
    setError(null);

    try {
      const reordered = await adminRequest<AdminCollectionListItem[]>(
        "/api/admin/collections/reorder",
        {
          method: "PUT",
          body: JSON.stringify({
            orderedIds: nextCollections.map((collection) => collection.id),
          }),
        },
      );
      setCollections(reordered);
    } catch (reorderError: unknown) {
      setError(getUnknownErrorMessage(reorderError));
    } finally {
      setReordering(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!collectionToDelete) {
      return;
    }

    setDeletePending(true);
    setDeleteError(null);

    try {
      await adminRequest<{ deleted: true }>(
        `/api/admin/collections/${collectionToDelete.id}`,
        { method: "DELETE" },
      );
      setCollectionToDelete(null);
      await loadCollections();
    } catch (deleteFailure: unknown) {
      setDeleteError(getUnknownErrorMessage(deleteFailure));
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-medium tracking-tight text-accent-primary">
            Collections
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Create, publish, and arrange the public galleries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormCollection(null)}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-4 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
        >
          New collection
        </button>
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
          Updating collection order…
        </p>
      ) : null}

      {loading ? (
        <AdminLoadingState label="Loading collections…" />
      ) : collections.length === 0 ? (
        <p className="rounded-md border border-border-subtle bg-bg-surface p-4 text-sm text-text-secondary">
          No collections yet. Create the first gallery to begin.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {collections.map((collection, index) => (
            <li
              key={collection.id}
              className="rounded-lg border border-border-subtle bg-bg-surface p-3 sm:p-4"
            >
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
                <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-md bg-bg-elevated sm:h-28 sm:w-28">
                  <FadeImage
                    src={collection.coverImageUrl}
                    alt={`${collection.title} cover`}
                    fill
                    sizes="(max-width: 639px) 100vw, 112px"
                    showSpinner
                    spinnerTone="admin"
                    imgClassName="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 truncate text-base font-medium text-text-primary">
                      {collection.title}
                    </h3>
                    <span
                      className={`rounded-sm px-2 py-0.5 text-xs tracking-wide uppercase ${
                        collection.isPublished
                          ? "bg-bg-elevated text-success"
                          : "bg-bg-elevated text-text-muted"
                      }`}
                    >
                      {collection.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-text-secondary">
                    /{collection.slug}
                  </p>
                  <p className="mt-1 text-sm text-text-muted">
                    {collection._count.photos === 1
                      ? "1 photograph"
                      : `${collection._count.photos} photographs`}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFormCollection(collection)}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated px-3 text-sm text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setPhotosCollection(collection)}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated px-3 text-sm text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
                >
                  Manage Photos
                </button>
                <button
                  type="button"
                  onClick={() => void handleReorder(index, -1)}
                  disabled={reordering || index === 0}
                  aria-label={`Move ${collection.title} up`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-subtle text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-40"
                >
                  <ChevronUp aria-hidden="true" className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleReorder(index, 1)}
                  disabled={reordering || index === collections.length - 1}
                  aria-label={`Move ${collection.title} down`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-subtle text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-40"
                >
                  <ChevronDown aria-hidden="true" className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setCollectionToDelete(collection);
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle px-3 text-sm text-danger transition-colors hover:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formCollection !== undefined ? (
        <CollectionFormModal
          collection={formCollection}
          onClose={() => setFormCollection(undefined)}
          onSaved={() => {
            setFormCollection(undefined);
            void loadCollections();
          }}
        />
      ) : null}

      {photosCollection ? (
        <CollectionPhotosDrawer
          collectionId={photosCollection.id}
          collectionTitle={photosCollection.title}
          onClose={() => setPhotosCollection(null)}
          onChanged={() => {
            void loadCollections();
          }}
        />
      ) : null}

      {collectionToDelete ? (
        <ConfirmDialog
          title="Delete collection"
          message={`Delete “${collectionToDelete.title}” and all of its photographs? This cannot be undone.`}
          confirmLabel="Delete collection"
          pending={deletePending}
          error={deleteError}
          onConfirm={() => void handleDelete()}
          onCancel={() => {
            if (!deletePending) {
              setCollectionToDelete(null);
            }
          }}
        />
      ) : null}
    </section>
  );
}
