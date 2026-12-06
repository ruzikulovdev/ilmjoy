import { createHmac, randomBytes, timingSafeEqual } from "crypto";

export interface StudyPassTokenPayload {
  passId: string;
  bookingId: string;
  placeId: string;
  orgId: string | null;
  nonce: string;
  iat: number; // Unix seconds
  exp: number; // Unix seconds
  demo: boolean;
}

export interface VerifyStudyPassTokenResult {
  valid: boolean;
  reason?: "malformed" | "invalid_signature" | "expired";
  payload?: StudyPassTokenPayload;
}

const globalForSecret = globalThis as unknown as { __ilmjoyEphemeralQrSecret?: string };

function getQrSigningSecret(): string {
  const configured = process.env.QR_SIGNING_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalForSecret.__ilmjoyEphemeralQrSecret) {
    // Ephemeral process secret for zero-config local/demo runs.
    // Production deployments MUST configure QR_SIGNING_SECRET in environment variables.
    globalForSecret.__ilmjoyEphemeralQrSecret = randomBytes(32).toString("hex");
  }
  return globalForSecret.__ilmjoyEphemeralQrSecret;
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  return Buffer.from(padded, "base64");
}

export function generatePassNonce(): string {
  return randomBytes(12).toString("hex");
}

/**
 * Generates an HMAC-SHA256 signed, time-limited QR payload.
 * Intentionally excludes PII (no phone numbers, emails, or personal identifiers).
 */
export function signStudyPassToken(payload: StudyPassTokenPayload): string {
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = createHmac("sha256", getQrSigningSecret()).update(encodedPayload).digest();
  const encodedSig = toBase64Url(signature);
  return `ILMJOY1.${encodedPayload}.${encodedSig}`;
}

export function verifyStudyPassToken(
  token: string,
  nowMs: number = Date.now()
): VerifyStudyPassTokenResult {
  if (!token || typeof token !== "string") {
    return { valid: false, reason: "malformed" };
  }
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "ILMJOY1") {
    return { valid: false, reason: "malformed" };
  }

  const [, encodedPayload, encodedSig] = parts;
  const expectedSig = createHmac("sha256", getQrSigningSecret()).update(encodedPayload).digest();
  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(encodedSig);
  } catch {
    return { valid: false, reason: "malformed" };
  }

  if (providedSig.length !== expectedSig.length || !timingSafeEqual(providedSig, expectedSig)) {
    return { valid: false, reason: "invalid_signature" };
  }

  try {
    const rawJson = fromBase64Url(encodedPayload).toString("utf8");
    const parsed = JSON.parse(rawJson) as StudyPassTokenPayload;
    if (!parsed.passId || !parsed.bookingId || !parsed.placeId || !parsed.nonce || !parsed.exp) {
      return { valid: false, reason: "malformed" };
    }
    const nowSec = Math.floor(nowMs / 1000);
    if (parsed.exp <= nowSec) {
      return { valid: false, reason: "expired", payload: parsed };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: "malformed" };
  }
}
