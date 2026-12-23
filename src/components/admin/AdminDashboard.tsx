"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ChangePasswordModal } from "@/components/admin/ChangePasswordModal";
import { CollectionsTab } from "@/components/admin/CollectionsTab";
import { ProfileTab } from "@/components/admin/ProfileTab";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import type { AdminTab } from "@/components/admin/types";

interface AdminDashboardProps {
  adminEmail: string;
}

export function AdminDashboard({ adminEmail }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("collections");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout(): Promise<void> {
    setLogoutPending(true);
    setLogoutError(null);

    try {
      await adminRequest<{ loggedOut: true }>("/api/admin/auth/logout", {
        method: "POST",
      });
      router.refresh();
    } catch (logoutFailure: unknown) {
      setLogoutError(getUnknownErrorMessage(logoutFailure));
      setLogoutPending(false);
    }
  }

  return (
    <>
      <AdminShell
        adminEmail={adminEmail}
        activeTab={activeTab}
        logoutPending={logoutPending}
        onTabChange={setActiveTab}
        onChangePassword={() => setPasswordOpen(true)}
        onLogout={() => {
          void handleLogout();
        }}
      >
        {logoutError ? (
          <p className="mb-4 text-sm text-danger" role="alert">
            {logoutError}
          </p>
        ) : null}
        {activeTab === "collections" ? <CollectionsTab /> : <ProfileTab />}
      </AdminShell>

      {passwordOpen ? (
        <ChangePasswordModal
          onClose={() => setPasswordOpen(false)}
          onChanged={() => {
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}
