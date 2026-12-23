import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "@/server/config/env";

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function isValidAdminSegment(segment: string): boolean {
  const actual = sha256Digest(segment);
  const expected = sha256Digest(env.ADMIN_SECRET_PATH);

  return timingSafeEqual(actual, expected);
}
