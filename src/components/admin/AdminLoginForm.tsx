"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPendingLabel } from "@/components/admin/AdminPendingLabel";
import {
  adminRequest,
  getUnknownErrorMessage,
} from "@/components/admin/admin-api";
import type { AdminIdentity } from "@/components/admin/types";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      await adminRequest<AdminIdentity>("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.refresh();
    } catch (submitError: unknown) {
      setError(getUnknownErrorMessage(submitError));
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-1 flex-col justify-center overflow-x-hidden px-4 py-10 sm:px-6">
      <section className="rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6">
        <p className="text-xs tracking-wide text-text-muted uppercase">
          Studio access
        </p>
        <h1 className="mt-3 text-2xl font-medium tracking-tight text-accent-primary">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-normal text-text-secondary">
          Enter your credentials to manage the portfolio.
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-email" className="text-sm text-text-secondary">
              Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              disabled={pending}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="admin-password" className="text-sm text-text-secondary">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              disabled={pending}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-11 w-full min-w-0 rounded-md border border-border-subtle bg-bg-base px-3 text-sm text-text-primary outline-none focus-visible:border-accent-primary"
            />
          </div>

          {error ? (
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-primary px-4 text-sm font-medium text-bg-base transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60"
          >
            <AdminPendingLabel
              pending={pending}
              pendingLabel="Signing in…"
              idleLabel="Sign in"
            />
          </button>
        </form>
      </section>
    </main>
  );
}
