import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required (pooled Neon connection string)."),
  DATABASE_URL_UNPOOLED: z
    .string()
    .min(
      1,
      "DATABASE_URL_UNPOOLED is required (direct Neon connection string for Prisma CLI).",
    ),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  BLOB_STORE_ID: z.string().optional(),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters."),
  ADMIN_SECRET_PATH: z
    .string()
    .min(1, "ADMIN_SECRET_PATH is required.")
    .refine(
      (value) => !value.startsWith("/"),
      "ADMIN_SECRET_PATH must not start with a slash.",
    ),
  ADMIN_INITIAL_EMAIL: z.email("ADMIN_INITIAL_EMAIL must be a valid email address."),
  ADMIN_INITIAL_PASSWORD: z
    .string()
    .min(1, "ADMIN_INITIAL_PASSWORD is required."),
  NEXT_PUBLIC_SITE_URL: z.url("NEXT_PUBLIC_SITE_URL must be a valid URL."),
}).refine(
  (env) =>
    Boolean(env.BLOB_READ_WRITE_TOKEN?.trim()) ||
    Boolean(env.BLOB_STORE_ID?.trim()),
  {
    message:
      "Either BLOB_READ_WRITE_TOKEN (local) or BLOB_STORE_ID (Vercel OIDC) is required.",
    path: ["BLOB_READ_WRITE_TOKEN"],
  },
);

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

function formatEnvIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "env";
      return `- ${path}: ${issue.message}`;
    })
    .join("\n");
}

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(
      `Invalid environment variables. Fix the following and restart:\n${formatEnvIssues(result.error)}`,
    );
  }

  return result.data;
}

export function getEnv(): Env {
  cachedEnv ??= parseEnv();
  return cachedEnv;
}

export const env: Env = new Proxy({} as Env, {
  get(_target, property) {
    if (typeof property !== "string") {
      return undefined;
    }

    return getEnv()[property as keyof Env];
  },
});
