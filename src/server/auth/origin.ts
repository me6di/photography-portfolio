import { env } from "@/server/config/env";
import { ForbiddenError } from "@/server/http/response";

function normalizeOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function firstHeaderValue(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const first = value.split(",")[0]?.trim();
  return first && first.length > 0 ? first : null;
}

function getCandidateOrigin(request: Request): string | null {
  const originHeader = request.headers.get("origin")?.trim();

  if (originHeader && originHeader !== "null") {
    return normalizeOrigin(originHeader);
  }

  const refererHeader = request.headers.get("referer")?.trim();

  if (!refererHeader) {
    return null;
  }

  return normalizeOrigin(refererHeader);
}

function collectAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();
  const requestUrl = new URL(request.url);
  allowed.add(requestUrl.origin);

  const forwardedHost = firstHeaderValue(request.headers.get("x-forwarded-host"));
  const host = forwardedHost ?? firstHeaderValue(request.headers.get("host"));
  const forwardedProto = firstHeaderValue(
    request.headers.get("x-forwarded-proto"),
  );
  const protocol = forwardedProto ?? requestUrl.protocol.replace(":", "");

  if (host) {
    const hostOrigin = normalizeOrigin(`${protocol}://${host}`);
    if (hostOrigin) {
      allowed.add(hostOrigin);
    }
  }

  if (process.env.NODE_ENV === "production") {
    const siteOrigin = normalizeOrigin(env.NEXT_PUBLIC_SITE_URL);
    if (siteOrigin) {
      allowed.add(siteOrigin);
    }
  }

  return allowed;
}

export function assertSameOrigin(request: Request): void {
  const candidateOrigin = getCandidateOrigin(request);

  if (!candidateOrigin) {
    throw new ForbiddenError("Invalid request origin.");
  }

  const allowedOrigins = collectAllowedOrigins(request);

  if (!allowedOrigins.has(candidateOrigin)) {
    throw new ForbiddenError("Invalid request origin.");
  }
}
