"use client";

import { useState, type FormEvent } from "react";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminPendingLabel } from "@/components/admin/AdminPendingLabel";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import type { AdminIdentity } from "@/components/admin/types";

interface ChangePasswordModalProps {
  onClose: () => void;
  onChanged: () => void;
}

const PASSWORD_REQUIREMENTS = [
  "At least 12 characters",
  "At least one uppercase letter",
  "At least one lowercase letter",
  "At least one number",
  "At least one special character",
  "Different from the current password",
];

export function ChangePasswordModal({
  onClose,
  onChanged,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setPending(true);

    try {
      await adminRequest<AdminIdentity>("/api/admin/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setSuccess(true);
      onChanged();
    } catch (submitError: unknown) {
      setError(getUnknownErrorMessage(submitError));
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminModal title="Change password" onClose={pending ? () => undefined : onClose}>
      {success ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-success" role="status">
            Password updated. Your session has been refreshed.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-4 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          >
            Done
          </button>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-normal text-text-muted">
            {PASSWORD_REQUIREMENTS.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>

          <div className="flex flex-col gap-2">
            <label htmlFor="current-password" className="text-sm text-text-secondary">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              disabled={pending}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="new-password" className="text-sm text-text-secondary">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              value={newPassword}
              disabled={pending}
              onChange={(event) => setNewPassword(event.target.value)}
              className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="confirm-password" className="text-sm text-text-secondary">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              disabled={pending}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
            />
          </div>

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
                pendingLabel="Updating…"
                idleLabel="Update password"
              />
            </button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}
