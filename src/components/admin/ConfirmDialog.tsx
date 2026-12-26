"use client";

import { AdminModal } from "@/components/admin/AdminModal";
import { AdminPendingLabel } from "@/components/admin/AdminPendingLabel";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  pending = false,
  error = null,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AdminModal title={title} onClose={pending ? () => undefined : onCancel}>
      <p className="text-sm leading-normal text-text-secondary">{message}</p>
      {error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated px-4 text-sm text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-danger px-4 text-sm text-text-primary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
        >
          <AdminPendingLabel
            pending={pending}
            pendingLabel="Working…"
            idleLabel={confirmLabel}
          />
        </button>
      </div>
    </AdminModal>
  );
}
