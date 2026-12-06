import { describe, expect, it } from "vitest";
import {
  generatePassNonce,
  signStudyPassToken,
  verifyStudyPassToken,
} from "@/lib/domain/qr-token";

describe("QR Study Pass Cryptographic Tokens", () => {
  it("signs and verifies valid token without embedding PII", () => {
    const nowMs = Date.parse("2026-12-06T10:00:00Z");
    const iat = Math.floor(nowMs / 1000);
    const token = signStudyPassToken({
      passId: "pass-123",
      bookingId: "bk-123",
      placeId: "plc-01",
      orgId: "org-01",
      nonce: generatePassNonce(),
      iat,
      exp: iat + 3600,
      demo: true,
    });

    const verified = verifyStudyPassToken(token, nowMs + 60_000);
    expect(verified.valid).toBe(true);
    expect(verified.payload?.passId).toBe("pass-123");

    // Ensure token payload has no phone/email keys
    const decodedJson = Buffer.from(token.split(".")[1], "base64url").toString("utf8");
    expect(decodedJson).not.toContain("phone");
    expect(decodedJson).not.toContain("email");
  });

  it("rejects expired or tampered tokens", () => {
    const nowMs = Date.parse("2026-12-06T10:00:00Z");
    const iat = Math.floor(nowMs / 1000);
    const token = signStudyPassToken({
      passId: "pass-123",
      bookingId: "bk-123",
      placeId: "plc-01",
      orgId: "org-01",
      nonce: "nonce12345678",
      iat,
      exp: iat + 60,
      demo: true,
    });

    const expired = verifyStudyPassToken(token, nowMs + 120_000);
    expect(expired.valid).toBe(false);
    expect(expired.reason).toBe("expired");

    const tampered = `${token.slice(0, -3)}xxx`;
    const invalidSig = verifyStudyPassToken(tampered, nowMs + 10_000);
    expect(invalidSig.valid).toBe(false);
    expect(invalidSig.reason).toBe("invalid_signature");
  });
});
