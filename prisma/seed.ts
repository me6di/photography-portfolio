import { config } from "dotenv";
import { DEFAULT_USER_AGREEMENT } from "../src/lib/legal";

config({ path: ".env.local" });
config({ path: ".env" });

const DEFAULT_SITE_PROFILE = {
  id: "main",
  siteTitle: "Photography Portfolio",
  headerTitle: "Photography Portfolio",
  siteSubtitle: "Fine art photography and selected works",
  ownerName: "",
  userAgreement: DEFAULT_USER_AGREEMENT,
  bioTitle: "About the photographer",
  bioContent:
    "This portfolio presents a curated selection of photographs exploring light, landscape, and quiet observation. Replace this placeholder biography from the admin panel.",
  contactEmail: "hello@example.com",
} as const;

async function seed(): Promise<void> {
  const { getEnv } = await import("../src/server/config/env");
  const { hashPassword } = await import("../src/server/auth/password");
  const { prisma } = await import("../src/server/db/prisma");

  const env = getEnv();
  const adminEmail = env.ADMIN_INITIAL_EMAIL.trim().toLowerCase();

  const existingAdmin = await prisma.admin.findFirst({
    select: { id: true },
  });

  if (!existingAdmin) {
    const passwordHash = await hashPassword(env.ADMIN_INITIAL_PASSWORD);

    await prisma.admin.create({
      data: {
        email: adminEmail,
        passwordHash,
      },
    });

    console.log("Created the initial admin account.");
  } else {
    console.log("Admin account already exists. Skipping admin seed.");
  }

  const existingProfile = await prisma.siteProfile.findUnique({
    where: { id: DEFAULT_SITE_PROFILE.id },
    select: { id: true, userAgreement: true },
  });

  if (!existingProfile) {
    await prisma.siteProfile.create({
      data: DEFAULT_SITE_PROFILE,
    });

    console.log("Created the default site profile.");
  } else if (existingProfile.userAgreement.trim().length === 0) {
    await prisma.siteProfile.update({
      where: { id: DEFAULT_SITE_PROFILE.id },
      data: { userAgreement: DEFAULT_USER_AGREEMENT },
    });

    console.log("Applied the default user agreement to the existing profile.");
  } else {
    console.log("Site profile already exists. Skipping profile seed.");
  }
}

seed()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown seed error.";
    console.error(`Database seed failed: ${message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    const { getPrismaClient } = await import("../src/server/db/prisma");
    await getPrismaClient().$disconnect();
  });
