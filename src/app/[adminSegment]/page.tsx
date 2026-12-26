import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoadingState } from "@/components/admin/AdminPendingLabel";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getVerifiedAdminSession } from "@/server/auth/session";

function AdminGateFallback() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col items-center justify-center overflow-x-hidden px-4 py-8">
      <AdminLoadingState label="Loading studio…" />
    </main>
  );
}

async function AdminGate() {
  const session = await getVerifiedAdminSession();

  if (!session) {
    return <AdminLoginForm />;
  }

  return <AdminDashboard adminEmail={session.email} />;
}

export default function AdminGatePage() {
  return (
    <Suspense fallback={<AdminGateFallback />}>
      <AdminGate />
    </Suspense>
  );
}
