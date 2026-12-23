import {
  hashPassword,
  verifyDummyPassword,
  verifyPassword,
} from "@/server/auth/password";
import {
  assertNotRateLimited,
  clearLoginAttempts,
  recordFailedLogin,
} from "@/server/auth/rate-limit";
import {
  clearSessionCookie,
  createSessionCookie,
} from "@/server/auth/session";
import {
  UnauthorizedError,
  ValidationError,
} from "@/server/http/response";
import {
  findAdminByEmail,
  findAdminById,
  updatePasswordAndBumpTokenVersion,
} from "@/server/repositories/admin.repository";
import type {
  ChangePasswordInput,
  LoginInput,
} from "@/server/validators/auth.validator";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

export interface AdminIdentity {
  id: string;
  email: string;
}

export async function login(
  input: LoginInput,
  clientIp: string,
): Promise<AdminIdentity> {
  await assertNotRateLimited(clientIp);

  const admin = await findAdminByEmail(input.email);

  if (!admin) {
    await verifyDummyPassword();
    await recordFailedLogin(clientIp);
    throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = await verifyPassword(
    input.password,
    admin.passwordHash,
  );

  if (!passwordMatches) {
    await recordFailedLogin(clientIp);
    throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
  }

  await clearLoginAttempts(clientIp);
  await createSessionCookie(admin.id, admin.tokenVersion);

  return {
    id: admin.id,
    email: admin.email,
  };
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
}

export async function changePassword(
  adminId: string,
  input: ChangePasswordInput,
): Promise<AdminIdentity> {
  const admin = await findAdminById(adminId);

  if (!admin) {
    throw new UnauthorizedError();
  }

  const currentPasswordMatches = await verifyPassword(
    input.currentPassword,
    admin.passwordHash,
  );

  if (!currentPasswordMatches) {
    throw new UnauthorizedError("Current password is incorrect.");
  }

  if (input.newPassword === input.currentPassword) {
    throw new ValidationError(
      "New password must be different from the current password.",
    );
  }

  const passwordHash = await hashPassword(input.newPassword);
  const updatedAdmin = await updatePasswordAndBumpTokenVersion(
    admin.id,
    passwordHash,
  );

  await createSessionCookie(updatedAdmin.id, updatedAdmin.tokenVersion);

  return {
    id: updatedAdmin.id,
    email: updatedAdmin.email,
  };
}
