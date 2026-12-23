export class AdminApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

interface ApiSuccessBody<T> {
  ok: true;
  data: T;
}

interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isApiSuccessBody<T>(value: unknown): value is ApiSuccessBody<T> {
  return isRecord(value) && value.ok === true && "data" in value;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!isRecord(value) || value.ok !== false || !isRecord(value.error)) {
    return false;
  }

  return typeof value.error.message === "string";
}

export function getAdminErrorMessage(status: number, serverMessage?: string): string {
  if (serverMessage && serverMessage.trim().length > 0) {
    return serverMessage;
  }

  switch (status) {
    case 400:
      return "The request could not be completed. Please check the form and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 409:
      return "This change conflicts with existing data.";
    case 413:
      return "The file is too large. Please use an image of 1 MB or smaller.";
    case 429:
      return "Too many requests. Please wait and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export function getUnknownErrorMessage(error: unknown): string {
  if (error instanceof AdminApiError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function adminRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);

  if (
    init.body !== undefined &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers,
  });

  const payload = await parseJsonSafe(response);

  if (!response.ok) {
    const serverMessage = isApiErrorBody(payload)
      ? payload.error.message
      : undefined;
    throw new AdminApiError(
      getAdminErrorMessage(response.status, serverMessage),
      response.status,
    );
  }

  if (!isApiSuccessBody<T>(payload)) {
    throw new AdminApiError(
      "Something went wrong. Please try again.",
      response.status,
    );
  }

  return payload.data;
}
