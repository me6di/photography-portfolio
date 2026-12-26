import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";

interface AdminPendingLabelProps {
  pending: boolean;
  pendingLabel: string;
  idleLabel: ReactNode;
}

export function AdminPendingLabel({
  pending,
  pendingLabel,
  idleLabel,
}: AdminPendingLabelProps) {
  if (!pending) {
    return idleLabel;
  }

  return (
    <span className="inline-flex items-center justify-center gap-2">
      <Spinner tone="admin" size="sm" />
      <span>{pendingLabel}</span>
    </span>
  );
}

interface AdminLoadingStateProps {
  label: string;
}

export function AdminLoadingState({ label }: AdminLoadingStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border-subtle bg-bg-surface px-4 py-10"
      role="status"
      aria-live="polite"
    >
      <Spinner tone="admin" label={label} />
      <p className="text-sm text-text-secondary">{label}</p>
    </div>
  );
}
