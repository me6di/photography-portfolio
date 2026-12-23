import type { ZodType } from "zod";
import { ValidationError } from "@/server/http/response";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError("Invalid JSON body.");
  }
}

export function parseWithSchema<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new ValidationError(firstIssue?.message ?? "Validation failed");
  }

  return result.data;
}

export function isMultipartRequest(request: Request): boolean {
  const contentType = request.headers.get("content-type") ?? "";
  return contentType.toLowerCase().includes("multipart/form-data");
}

export async function parseFormData(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw new ValidationError("Invalid multipart form data.");
  }
}

export function getFormString(
  formData: FormData,
  key: string,
): string | undefined {
  const value = formData.get(key);

  if (value === null) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new ValidationError(`${key} must be a text field.`);
  }

  return value;
}

export function getRequiredFile(formData: FormData, key: string): File {
  const value = formData.get(key);

  if (!(value instanceof File) || value.size <= 0) {
    throw new ValidationError(`${key} file is required.`);
  }

  return value;
}

export function getOptionalFile(
  formData: FormData,
  key: string,
): File | undefined {
  const value = formData.get(key);

  if (value === null) {
    return undefined;
  }

  if (!(value instanceof File)) {
    throw new ValidationError(`${key} must be a file.`);
  }

  if (value.size <= 0) {
    return undefined;
  }

  return value;
}

export function parseOptionalBooleanField(
  value: string | undefined,
  fieldName: string,
): boolean | undefined {
  if (value === undefined || value.trim() === "") {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "true" || normalized === "1") {
    return true;
  }

  if (normalized === "false" || normalized === "0") {
    return false;
  }

  throw new ValidationError(`${fieldName} must be true or false.`);
}

export function emptyToUndefined(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}
