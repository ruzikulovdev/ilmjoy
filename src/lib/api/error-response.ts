import { NextResponse } from "next/server";

export function handleApiError(err: unknown) {
  const message = err instanceof Error ? err.message : "UNKNOWN_ERROR";

  if (message.startsWith("FORBIDDEN:")) {
    return NextResponse.json(
      { error: message.replace("FORBIDDEN:", ""), code: "FORBIDDEN" },
      { status: 403 }
    );
  }
  if (message.startsWith("RATE_LIMITED:")) {
    const retryAfter = message.split(":")[1] ?? "60";
    return NextResponse.json(
      {
        error: `Juda ko‘p so‘rov yuborildi. ${retryAfter} soniyadan keyin urinib ko‘ring.`,
        code: "RATE_LIMITED",
        retryAfterSeconds: Number(retryAfter),
      },
      { status: 429 }
    );
  }
  if (
    message.startsWith("NO_CAPACITY:") ||
    message.startsWith("QUOTA_UNAVAILABLE:") ||
    message.startsWith("QR_INVALID:") ||
    message.startsWith("QR_NOT_ACTIVE:") ||
    message.startsWith("AGREEMENT_REQUIRED:") ||
    message === "DUPLICATE_WAITLIST" ||
    message === "DUPLICATE_ACTIVE_CHECKIN" ||
    message === "QR_ALREADY_USED_OR_ACTIVE" ||
    message === "QR_PLACE_MISMATCH" ||
    message === "QR_NONCE_MISMATCH" ||
    message === "CONSENT_REQUIRED" ||
    message === "GUARDIAN_CONSENT_REQUIRED" ||
    message === "BOOKING_NOT_SUPPORTED_FOR_NON_PARTNER"
  ) {
    return NextResponse.json({ error: message, code: message.split(":")[0] }, { status: 409 });
  }
  if (
    message === "PLACE_NOT_FOUND" ||
    message === "BOOKABLE_SPACE_NOT_FOUND" ||
    message === "BOOKING_NOT_FOUND" ||
    message === "PASS_NOT_FOUND" ||
    message === "LEAD_NOT_FOUND" ||
    message === "QUOTA_NOT_FOUND" ||
    message === "APPLICATION_NOT_FOUND"
  ) {
    return NextResponse.json({ error: message, code: message }, { status: 404 });
  }

  return NextResponse.json({ error: message, code: "BAD_REQUEST" }, { status: 400 });
}
