import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";
import { env } from "@/server/config/env";
import { UnauthorizedError } from "@/server/http/response";
import { findAdminById } from "@/server/repositories/admin.repository";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const SESSION_ISSUER = "photography-portfolio";

const sessionPayloadSchema = z.object({
  sub: z.string().min(1),
  tv: z.number().int().nonnegative(),
});

export interface AdminSession {
  id: string;
  email: string;
}

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function getSessionCookieName(): string {
  return isProduction() ? "__Host-portfolio_session" : "portfolio_session";
}

function getSessionSecretKey(): Uint8Array {
  return new TextEncoder().encode(env.SESSION_SECRET);
}

function getSessionCookieOptions(): {
  httpOnly: true;
  secure: boolean;
  sameSite: "strict";
  path: "/";
  maxAge: number;
} {
  return {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

async function signSessionToken(
  adminId: string,
  tokenVersion: number,
): Promise<string> {
  return new SignJWT({ tv: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuer(SESSION_ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSessionSecretKey());
}

export async function createSessionCookie(
  adminId: string,
  tokenVersion: number,
): Promise<void> {
  const token = await signSessionToken(adminId, tokenVersion);
  const cookieStore = await cookies();

  cookieStore.set(getSessionCookieName(), token, getSessionCookieOptions());
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(getSessionCookieName(), "", {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });
}

export async function getVerifiedAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSessionSecretKey(), {
      algorithms: ["HS256"],
      issuer: SESSION_ISSUER,
    });

    const parsed = sessionPayloadSchema.safeParse({
      sub: payload.sub,
      tv: payload.tv,
    });

    if (!parsed.success) {
      return null;
    }

    const admin = await findAdminById(parsed.data.sub);

    if (!admin || admin.tokenVersion !== parsed.data.tv) {
      return null;
    }

    return {
      id: admin.id,
      email: admin.email,
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getVerifiedAdminSession();

  if (!session) {
    throw new UnauthorizedError();
  }

  return session;
}
