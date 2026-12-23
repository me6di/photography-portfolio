import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Load local env files for Prisma CLI. Next.js loads these automatically at runtime.
config({ path: [".env.local", ".env"] });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma ORM 7 reads the connection URL from this config file.
    // Use the unpooled Neon URL so CLI migrations bypass PgBouncer.
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
