import crypto from "crypto";

const LOGIN_ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I ambiguity

/** 6-char human-friendly login ID, e.g. "A7K92P" */
export function generateLoginId(length = 6): string {
  let id = "";
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    id += LOGIN_ID_ALPHABET[bytes[i] % LOGIN_ID_ALPHABET.length];
  }
  return id;
}

/** 6-digit numeric verification code, e.g. "482931" */
export function generateVerificationCode(): string {
  const n = crypto.randomInt(0, 1_000_000);
  return n.toString().padStart(6, "0");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
