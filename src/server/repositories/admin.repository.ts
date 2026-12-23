import type { Admin, LoginAttempt } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export async function findAdminByEmail(email: string): Promise<Admin | null> {
  return prisma.admin.findUnique({
    where: { email },
  });
}

export async function findAdminById(id: string): Promise<Admin | null> {
  return prisma.admin.findUnique({
    where: { id },
  });
}

export async function updatePasswordAndBumpTokenVersion(
  id: string,
  passwordHash: string,
): Promise<Admin> {
  return prisma.admin.update({
    where: { id },
    data: {
      passwordHash,
      tokenVersion: { increment: 1 },
    },
  });
}

export async function findLoginAttemptByIpHash(
  ipHash: string,
): Promise<LoginAttempt | null> {
  return prisma.loginAttempt.findUnique({
    where: { ipHash },
  });
}

export async function incrementLoginAttempt(
  ipHash: string,
): Promise<LoginAttempt> {
  return prisma.loginAttempt.upsert({
    where: { ipHash },
    create: {
      ipHash,
      attempts: 1,
    },
    update: {
      attempts: { increment: 1 },
    },
  });
}

export async function lockLoginAttempt(
  ipHash: string,
  lockedUntil: Date,
): Promise<LoginAttempt> {
  return prisma.loginAttempt.update({
    where: { ipHash },
    data: { lockedUntil },
  });
}

export async function deleteLoginAttemptByIpHash(ipHash: string): Promise<void> {
  await prisma.loginAttempt.deleteMany({
    where: { ipHash },
  });
}
