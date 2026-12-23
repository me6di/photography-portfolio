import { z } from "zod";

const SPECIAL_CHARACTER_PATTERN = /[^A-Za-z0-9]/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password must be at most 128 characters."),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Current password is required.")
    .max(128, "Current password must be at most 128 characters."),
  newPassword: z
    .string()
    .min(12, "New password must be at least 12 characters.")
    .max(128, "New password must be at most 128 characters.")
    .regex(/[A-Z]/, "New password must include an uppercase letter.")
    .regex(/[a-z]/, "New password must include a lowercase letter.")
    .regex(/[0-9]/, "New password must include a number.")
    .regex(
      SPECIAL_CHARACTER_PATTERN,
      "New password must include a special character.",
    ),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
