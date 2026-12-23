import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isValidAdminSegment } from "@/server/auth/admin-segment";

const PUBLIC_FIRST_SEGMENTS = new Set([
  "api",
  "collections",
  "_next",
  "_not-found",
]);

function getFirstSegment(pathname: string): string | null {
  const segment = pathname.split("/").find((part) => part.length > 0);
  return segment ?? null;
}

export function proxy(request: NextRequest): NextResponse {
  const firstSegment = getFirstSegment(request.nextUrl.pathname);

  if (!firstSegment || PUBLIC_FIRST_SEGMENTS.has(firstSegment)) {
    return NextResponse.next();
  }

  if (!isValidAdminSegment(firstSegment)) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/_not-found";
    return NextResponse.rewrite(notFoundUrl, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
