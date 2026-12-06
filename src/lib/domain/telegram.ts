import { createHmac, timingSafeEqual } from "crypto";

export interface TelegramInitDataValidationResult {
  valid: boolean;
  reason?: string;
  user?: {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    language_code?: string;
  };
  authDate?: number;
}

/**
 * Validates Telegram Mini App `initData` using official HMAC-SHA256 derivation:
 * secret_key = HMAC_SHA256("WebAppData", bot_token)
 * hash = HMAC_SHA256(secret_key, data_check_string)
 * Never trusts initDataUnsafe for authentication.
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string | undefined,
  maxAgeSeconds = 86400,
  nowMs = Date.now()
): TelegramInitDataValidationResult {
  if (!botToken) {
    return { valid: false, reason: "TELEGRAM_BOT_TOKEN is not configured." };
  }
  if (!initData || typeof initData !== "string") {
    return { valid: false, reason: "Missing initData payload." };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, reason: "Missing initData hash." };
  }
  params.delete("hash");

  const entries = Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const calculatedHash = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const providedBuf = Buffer.from(hash, "hex");
  const expectedBuf = Buffer.from(calculatedHash, "hex");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return { valid: false, reason: "Invalid Telegram initData signature." };
  }

  const authDate = Number(params.get("auth_date") ?? "0");
  const nowSec = Math.floor(nowMs / 1000);
  if (!authDate || nowSec - authDate > maxAgeSeconds) {
    return { valid: false, reason: "Expired Telegram initData auth_date." };
  }

  let user: TelegramInitDataValidationResult["user"];
  const userRaw = params.get("user");
  if (userRaw) {
    try {
      user = JSON.parse(userRaw);
    } catch {
      return { valid: false, reason: "Malformed Telegram user JSON." };
    }
  }

  return { valid: true, user, authDate };
}
