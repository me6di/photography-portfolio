"use client";

import type { ReactNode } from "react";
import { AdminPendingLabel } from "@/components/admin/AdminPendingLabel";
import type { AdminTab } from "@/components/admin/types";

interface AdminShellProps {
  adminEmail: string;
  activeTab: AdminTab;
  logoutPending: boolean;
  onTabChange: (tab: AdminTab) => void;
  onChangePassword: () => void;
  onLogout: () => void;
  children: ReactNode;
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "collections", label: "Collections" },
  { id: "profile", label: "Biography & CV" },
];

export function AdminShell({
  adminEmail,
  activeTab,
  logoutPending,
  onTabChange,
  onChangePassword,
  onLogout,
  children,
}: AdminShellProps) {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col overflow-x-hidden bg-bg-base">
      <header className="sticky top-0 z-sticky border-b border-border-subtle bg-bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs tracking-wide text-text-muted uppercase">
                Admin
              </p>
              <h1 className="truncate text-lg font-medium tracking-tight text-accent-primary sm:text-xl">
                Portfolio dashboard
              </h1>
              <p className="mt-1 truncate text-sm text-text-secondary" title={adminEmail}>
                {adminEmail}
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
              <button
                type="button"
                onClick={onChangePassword}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated px-3 text-sm text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:flex-none"
              >
                Change Password
              </button>
              <button
                type="button"
                onClick={onLogout}
                disabled={logoutPending}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-border-subtle px-3 text-sm text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60 sm:flex-none"
              >
                <AdminPendingLabel
                  pending={logoutPending}
                  pendingLabel="Signing out…"
                  idleLabel="Logout"
                />
              </button>
            </div>
          </div>

          <nav aria-label="Admin sections" className="grid grid-cols-2 gap-2">
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center justify-center rounded-md px-2 text-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary ${
                    isActive
                      ? "bg-bg-elevated text-accent-primary"
                      : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-x-hidden px-4 py-5 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
