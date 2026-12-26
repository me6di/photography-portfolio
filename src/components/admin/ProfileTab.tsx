"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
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
  AdminProfile,
  AdminProfilePhoto,
} from "@/components/admin/types";

export function ProfileTab() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [siteTitle, setSiteTitle] = useState("");
  const [headerTitle, setHeaderTitle] = useState("");
  const [siteSubtitle, setSiteSubtitle] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [userAgreement, setUserAgreement] = useState("");
  const [bioTitle, setBioTitle] = useState("");
  const [bioContent, setBioContent] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [altText, setAltText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [faviconUploading, setFaviconUploading] = useState(false);
  const [faviconRemoving, setFaviconRemoving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<AdminProfilePhoto | null>(
    null,
  );
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const applyProfile = useCallback((nextProfile: AdminProfile): void => {
    setProfile(nextProfile);
    setSiteTitle(nextProfile.siteTitle);
    setHeaderTitle(nextProfile.headerTitle);
    setSiteSubtitle(nextProfile.siteSubtitle);
    setOwnerName(nextProfile.ownerName);
    setUserAgreement(nextProfile.userAgreement);
    setBioTitle(nextProfile.bioTitle);
    setBioContent(nextProfile.bioContent);
    setContactEmail(nextProfile.contactEmail);
  }, []);

  const loadProfile = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const data = await adminRequest<AdminProfile>("/api/admin/profile");
      applyProfile(data);
    } catch (loadError: unknown) {
      setError(getUnknownErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [applyProfile]);

  useEffect(() => {
    let cancelled = false;

    void adminRequest<AdminProfile>("/api/admin/profile")
      .then((data) => {
        if (!cancelled) {
          applyProfile(data);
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
  }, [applyProfile]);

  async function handleSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updated = await adminRequest<AdminProfile>("/api/admin/profile", {
        method: "PATCH",
        body: JSON.stringify({
          siteTitle,
          headerTitle,
          siteSubtitle,
          ownerName,
          userAgreement,
          bioTitle,
          bioContent,
          contactEmail,
        }),
      });
      applyProfile(updated);
      setSuccess("Site details, biography, and legal text saved.");
    } catch (saveError: unknown) {
      setError(getUnknownErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function handleFaviconUpload(fileList: FileList | null): Promise<void> {
    const file = fileList?.[0];

    if (!file) {
      return;
    }

    const validationError = validateClientImageFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setFaviconUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.set("file", file);

      const updated = await adminRequest<AdminProfile>(
        "/api/admin/profile/favicon",
        {
          method: "POST",
          body: formData,
        },
      );
      applyProfile(updated);
      setSuccess("Browser tab icon uploaded.");
    } catch (uploadError: unknown) {
      setError(getUnknownErrorMessage(uploadError));
    } finally {
      setFaviconUploading(false);
    }
  }

  async function handleFaviconRemove(): Promise<void> {
    setFaviconRemoving(true);
    setError(null);
    setSuccess(null);

    try {
      const updated = await adminRequest<AdminProfile>(
        "/api/admin/profile/favicon",
        { method: "DELETE" },
      );
      applyProfile(updated);
      setSuccess("Browser tab icon removed.");
    } catch (removeError: unknown) {
      setError(getUnknownErrorMessage(removeError));
    } finally {
      setFaviconRemoving(false);
    }
  }

  async function handleUpload(fileList: FileList | null): Promise<void> {
    const file = fileList?.[0];

    if (!file) {
      return;
    }

    const validationError = validateClientImageFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.set("file", file);
      if (altText.trim()) {
        formData.set("altText", altText.trim());
      }

      const updated = await adminRequest<AdminProfile>(
        "/api/admin/profile/photos",
        {
          method: "POST",
          body: formData,
        },
      );
      applyProfile(updated);
      setAltText("");
      setSuccess("Profile photograph uploaded.");
    } catch (uploadError: unknown) {
      setError(getUnknownErrorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  }

  async function handleReorder(index: number, direction: -1 | 1): Promise<void> {
    if (!profile) {
      return;
    }

    const nextPhotos = moveItem(profile.photos, index, direction);

    if (!nextPhotos) {
      return;
    }

    setReordering(true);
    setError(null);

    try {
      const updated = await adminRequest<AdminProfile>(
        "/api/admin/profile/photos/reorder",
        {
          method: "PUT",
          body: JSON.stringify({
            orderedIds: nextPhotos.map((photo) => photo.id),
          }),
        },
      );
      applyProfile(updated);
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
        `/api/admin/profile/photos/${photoToDelete.id}`,
        { method: "DELETE" },
      );
      setPhotoToDelete(null);
      await loadProfile();
    } catch (deleteFailure: unknown) {
      setDeleteError(getUnknownErrorMessage(deleteFailure));
    } finally {
      setDeletePending(false);
    }
  }

  if (loading) {
    return <AdminLoadingState label="Loading biography…" />;
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-medium tracking-tight text-accent-primary">
          Biography & CV
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Update public branding, the header title, the browser tab icon, the
          copyright owner name, the user agreement, introduction, contact email,
          and portrait photographs.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="text-sm text-success" role="status">
          {success}
        </p>
      ) : null}

      <form
        className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-bg-surface p-4"
        onSubmit={(event) => void handleSave(event)}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="header-title" className="text-sm text-text-secondary">
            Header title
          </label>
          <input
            id="header-title"
            maxLength={120}
            value={headerTitle}
            disabled={saving}
            onChange={(event) => setHeaderTitle(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
          <p className="text-xs leading-normal text-text-muted">
            Shown in the site header, for example Photography Portfolio. If left
            empty, the site title is used.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="site-title" className="text-sm text-text-secondary">
            Site title
          </label>
          <input
            id="site-title"
            required
            maxLength={120}
            value={siteTitle}
            disabled={saving}
            onChange={(event) => setSiteTitle(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
          <p className="text-xs leading-normal text-text-muted">
            Used as the main hero heading on the homepage and in the footer.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="site-subtitle" className="text-sm text-text-secondary">
            Site subtitle
          </label>
          <input
            id="site-subtitle"
            required
            maxLength={200}
            value={siteSubtitle}
            disabled={saving}
            onChange={(event) => setSiteSubtitle(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="owner-name" className="text-sm text-text-secondary">
            Owner name
          </label>
          <input
            id="owner-name"
            maxLength={120}
            value={ownerName}
            disabled={saving}
            onChange={(event) => setOwnerName(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
          <p className="text-xs leading-normal text-text-muted">
            Used in the copyright line. If left empty, the site title is used.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="user-agreement" className="text-sm text-text-secondary">
            User agreement
          </label>
          <textarea
            id="user-agreement"
            rows={10}
            maxLength={8000}
            value={userAgreement}
            disabled={saving}
            onChange={(event) => setUserAgreement(event.target.value)}
            className="w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 py-2 text-sm leading-normal text-text-primary outline-none focus-visible:border-accent-primary"
          />
          <p className="text-xs leading-normal text-text-muted">
            Leave this empty to hide the User Agreement link in the footer.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="bio-title" className="text-sm text-text-secondary">
            Biography title
          </label>
          <input
            id="bio-title"
            required
            maxLength={120}
            value={bioTitle}
            disabled={saving}
            onChange={(event) => setBioTitle(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="bio-content" className="text-sm text-text-secondary">
            Biography
          </label>
          <textarea
            id="bio-content"
            required
            rows={8}
            maxLength={8000}
            value={bioContent}
            disabled={saving}
            onChange={(event) => setBioContent(event.target.value)}
            className="w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 py-2 text-sm leading-normal text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-email" className="text-sm text-text-secondary">
            Contact email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={contactEmail}
            disabled={saving}
            onChange={(event) => setContactEmail(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-4 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60 sm:self-start"
        >
          <AdminPendingLabel
            pending={saving}
            pendingLabel="Saving…"
            idleLabel="Save biography"
          />
        </button>
      </form>

      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-bg-surface p-4">
        <h3 className="text-lg font-medium text-text-primary">
          Browser Tab Icon (Favicon)
        </h3>
        <p className="text-sm leading-normal text-text-secondary">
          Upload a square PNG or WebP icon for the browser tab. JPEG is also
          accepted. Maximum size is 1 MB.
        </p>
        {profile?.faviconUrl ? (
          <div className="flex items-center gap-4">
            <FadeImage
              src={profile.faviconUrl}
              alt="Current browser tab icon"
              width={64}
              height={64}
              spinnerTone="admin"
              imgClassName="size-16 rounded-md border border-border-subtle bg-bg-base object-contain"
            />
            <p className="text-sm text-text-secondary">Current favicon</p>
          </div>
        ) : (
          <p className="text-sm text-text-secondary">
            No custom favicon is set.
          </p>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor="favicon-upload" className="text-sm text-text-secondary">
            {profile?.faviconUrl ? "Replace favicon" : "Upload favicon"}
          </label>
          <input
            id="favicon-upload"
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
            disabled={faviconUploading || faviconRemoving}
            onChange={(event) => {
              void handleFaviconUpload(event.target.files);
              event.target.value = "";
            }}
            className="block w-full min-w-0 text-sm text-text-secondary file:mr-3 file:inline-flex file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-bg-elevated file:px-3 file:text-sm file:text-text-primary"
          />
          {faviconUploading ? (
            <p
              className="inline-flex items-center gap-2 text-sm text-text-secondary"
              role="status"
            >
              <Spinner tone="admin" size="sm" />
              Uploading favicon…
            </p>
          ) : null}
        </div>
        {profile?.faviconUrl ? (
          <button
            type="button"
            onClick={() => void handleFaviconRemove()}
            disabled={faviconUploading || faviconRemoving}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle px-3 text-sm text-danger transition-colors hover:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60 sm:self-start"
          >
            <AdminPendingLabel
              pending={faviconRemoving}
              pendingLabel="Removing…"
              idleLabel="Remove favicon"
            />
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-bg-surface p-4">
        <h3 className="text-lg font-medium text-text-primary">
          Profile photographs
        </h3>
        <div className="flex flex-col gap-2">
          <label htmlFor="profile-alt-text" className="text-sm text-text-secondary">
            Alt text for the next upload
          </label>
          <input
            id="profile-alt-text"
            maxLength={200}
            value={altText}
            disabled={uploading}
            onChange={(event) => setAltText(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="profile-photo-upload" className="text-sm text-text-secondary">
            Upload photograph
          </label>
          <input
            id="profile-photo-upload"
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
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
          {uploading ? (
            <p
              className="inline-flex items-center gap-2 text-sm text-text-secondary"
              role="status"
            >
              <Spinner tone="admin" size="sm" />
              Uploading photograph…
            </p>
          ) : null}
        </div>

        {reordering ? (
          <p
            className="inline-flex items-center gap-2 text-sm text-text-secondary"
            role="status"
          >
            <Spinner tone="admin" size="sm" />
            Updating photograph order…
          </p>
        ) : null}

        {!profile || profile.photos.length === 0 ? (
          <p className="text-sm text-text-secondary">
            No profile photographs yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {profile.photos.map((photo, index) => (
              <li
                key={photo.id}
                className="rounded-md border border-border-subtle bg-bg-elevated p-3"
              >
                <FadeImage
                  src={photo.imageUrl}
                  alt={photo.altText || "Profile photograph"}
                  width={photo.width}
                  height={photo.height}
                  showSpinner
                  spinnerTone="admin"
                  imgClassName="mx-auto h-auto w-full max-w-full object-contain"
                />
                <p className="mt-2 text-sm text-text-secondary">
                  {photo.altText || "No alt text"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleReorder(index, -1)}
                    disabled={reordering || index === 0}
                    aria-label="Move profile photograph up"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-subtle text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-40"
                  >
                    <ChevronUp aria-hidden="true" className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReorder(index, 1)}
                    disabled={reordering || index === profile.photos.length - 1}
                    aria-label="Move profile photograph down"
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
                    className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle px-3 text-sm text-danger transition-colors hover:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {photoToDelete ? (
        <ConfirmDialog
          title="Delete profile photograph"
          message="Delete this profile photograph? This cannot be undone."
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
    </section>
  );
}
