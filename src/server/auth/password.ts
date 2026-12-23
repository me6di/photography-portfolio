import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";
import { promisify } from "node:util";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_SALT_LENGTH = 16;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;
const HASH_PREFIX = "scrypt";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>;

interface ParsedPasswordHash {
  n: number;
  r: number;
  p: number;
  salt: Buffer;
  hash: Buffer;
}

function scryptOptions(n: number, r: number, p: number): ScryptOptions {
  return { N: n, r, p, maxmem: SCRYPT_MAXMEM };
}

async function deriveKey(
  password: string,
  salt: Buffer,
  n: number,
  r: number,
  p: number,
): Promise<Buffer> {
  return scryptAsync(password, salt, SCRYPT_KEY_LENGTH, scryptOptions(n, r, p));
}

function parsePasswordHash(storedHash: string): ParsedPasswordHash | null {
  const parts = storedHash.split("$");

  if (parts.length !== 6 || parts[0] !== HASH_PREFIX) {
    return null;
  }

  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const saltHex = parts[4];
  const hashHex = parts[5];

  if (
    !Number.isInteger(n) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    n <= 1 ||
    r <= 0 ||
    p <= 0 ||
    saltHex === undefined ||
    hashHex === undefined ||
    saltHex.length === 0 ||
    hashHex.length === 0 ||
    saltHex.length % 2 !== 0 ||
    hashHex.length % 2 !== 0
  ) {
    return null;
  }

  try {
    const salt = Buffer.from(saltHex, "hex");
    const hash = Buffer.from(hashHex, "hex");

    if (salt.length === 0 || hash.length !== SCRYPT_KEY_LENGTH) {
      return null;
    }

    return { n, r, p, salt, hash };
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SCRYPT_SALT_LENGTH);
  const hash = await deriveKey(password, salt, SCRYPT_N, SCRYPT_R, SCRYPT_P);

  return [
    HASH_PREFIX,
    String(SCRYPT_N),
    String(SCRYPT_R),
    String(SCRYPT_P),
    salt.toString("hex"),
    hash.toString("hex"),
  ].join("$");
}

const dummyPasswordHashPromise = hashPassword(
  "portfolio-dummy-password-not-a-secret",
);

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parsed = parsePasswordHash(storedHash);

  if (!parsed) {
    await verifyDummyPassword();
    return false;
  }

  const derived = await deriveKey(
    password,
    parsed.salt,
    parsed.n,
    parsed.r,
    parsed.p,
  );

  if (derived.length !== parsed.hash.length) {
    return false;
  }

  return timingSafeEqual(derived, parsed.hash);
}

export async function verifyDummyPassword(): Promise<void> {
  const dummyHash = await dummyPasswordHashPromise;
  const parsed = parsePasswordHash(dummyHash);

  if (!parsed) {
    const salt = randomBytes(SCRYPT_SALT_LENGTH);
    await deriveKey(
      "timing-attack-mitigation",
      salt,
      SCRYPT_N,
      SCRYPT_R,
      SCRYPT_P,
    );
    return;
  }

  const derived = await deriveKey(
    "timing-attack-mitigation",
    parsed.salt,
    parsed.n,
    parsed.r,
    parsed.p,
  );

  if (derived.length === parsed.hash.length) {
    void timingSafeEqual(derived, parsed.hash);
  }
}
