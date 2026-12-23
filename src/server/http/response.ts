export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, 403, "FORBIDDEN");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed") {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict") {
    super(message, 409, "CONFLICT");
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests") {
    super(message, 429, "RATE_LIMITED");
  }
}

export interface ApiSuccessBody<T> {
  ok: true;
  data: T;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export const ADMIN_API_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
} as const;

export function apiSuccess<T>(
  data: T,
  status = 200,
  headers?: HeadersInit,
): Response {
  const body: ApiSuccessBody<T> = { ok: true, data };
  return Response.json(body, { status, headers });
}

export function apiError(error: unknown, headers?: HeadersInit): Response {
  if (error instanceof AppError) {
    const body: ApiErrorBody = {
      ok: false,
      error: {
        code: error.code,
        message: error.message,
      },
    };
    return Response.json(body, { status: error.statusCode, headers });
  }

  const body: ApiErrorBody = {
    ok: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred.",
    },
  };
  return Response.json(body, { status: 500, headers });
}
