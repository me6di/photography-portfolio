import { createHmac } from "node:crypto";
import { env } from "@/server/config/env";
import { RateLimitError } from "@/server/http/response";
import {
  deleteLoginAttemptByIpHash,
  findLoginAttemptByIpHash,
  incrementLoginAttempt,
  lockLoginAttempt,
} from "@/server/repositories/admin.repository";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const UNKNOWN_CLIENT_IP = "unknown";

function firstForwardedIp(headerValue: string | null): string | null {
  if (!headerValue) {
    return null;
  }

  const firstIp = headerValue.split(",")[0]?.trim();
  return firstIp && firstIp.length > 0 ? firstIp : null;
}

export function getClientIp(request: Request): string {
  const forwardedIp = firstForwardedIp(request.headers.get("x-forwarded-for"));

  if (forwardedIp) {
    return forwardedIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();

  if (realIp && realIp.length > 0) {
    return realIp;
  }

  return UNKNOWN_CLIENT_IP;
}

export function hashClientIp(ip: string): string {
  return createHmac("sha256", env.SESSION_SECRET).update(ip, "utf8").digest("hex");
}

function isLockActive(lockedUntil: Date | null, now: Date): boolean {
  return lockedUntil !== null && lockedUntil.getTime() > now.getTime();
}

export async function assertNotRateLimited(ip: string): Promise<void> {
  const ipHash = hashClientIp(ip);
  const attempt = await findLoginAttemptByIpHash(ipHash);

  if (!attempt) {
    return;
  }

  const now = new Date();

  if (isLockActive(attempt.lockedUntil, now)) {
    throw new RateLimitError(
      "Too many login attempts. Please try again later.",
    );
  }

  if (attempt.lockedUntil !== null && attempt.lockedUntil.getTime() <= now.getTime()) {
    await deleteLoginAttemptByIpHash(ipHash);
  }
}

export async function recordFailedLogin(ip: string): Promise<void> {
  const ipHash = hashClientIp(ip);
  const existing = await findLoginAttemptByIpHash(ipHash);
  const now = new Date();

  if (
    existing?.lockedUntil !== null &&
    existing?.lockedUntil !== undefined &&
    existing.lockedUntil.getTime() <= now.getTime()
  ) {
    await deleteLoginAttemptByIpHash(ipHash);
  }

  const updated = await incrementLoginAttempt(ipHash);

  if (updated.attempts >= MAX_FAILED_ATTEMPTS) {
    await lockLoginAttempt(
      ipHash,
      new Date(now.getTime() + LOCK_DURATION_MS),
    );
  }
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  await deleteLoginAttemptByIpHash(hashClientIp(ip));
}
