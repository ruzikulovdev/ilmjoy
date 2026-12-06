import { NextRequest, NextResponse } from "next/server";
import { checkSlidingRateLimit } from "@/lib/domain/rate-limit";
import { getDemoPresetActor } from "@/lib/auth/session";
import { listPlaces, updatePartnerOccupancy } from "@/lib/store/platform-store";

interface TelegramUpdatePayload {
  message?: {
    from?: { id: number; username?: string; first_name?: string };
    chat?: { id: number };
    text?: string;
  };
  callback_query?: {
    from?: { id: number; username?: string };
    data?: string;
  };
}

/**
 * Telegram Bot Webhook Router supporting:
 * /start, /places, /pass, /bookings, /help, and partner-only /occupancy
 */
export async function POST(req: NextRequest) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (expectedSecret) {
    const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token");
    if (incomingSecret !== expectedSecret) {
      return NextResponse.json({ error: "Invalid webhook secret" }, { status: 403 });
    }
  }

  const update = (await req.json().catch(() => null)) as TelegramUpdatePayload | null;
  if (!update) {
    return NextResponse.json({ error: "Malformed update" }, { status: 400 });
  }

  const tgUserId = update.message?.from?.id ?? update.callback_query?.from?.id ?? 0;
  const rl = checkSlidingRateLimit(`tg-bot:${tgUserId}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limited", retryAfterSeconds: rl.retryAfterSeconds },
      { status: 429 }
    );
  }

  const text = (update.message?.text ?? update.callback_query?.data ?? "").trim();
  const cmd = text.split(/\s+/)[0] ?? "";

  if (cmd === "/start") {
    return NextResponse.json({
      method: "sendMessage",
      text: "ILMJOY platformasiga xush kelibsiz! Bilim olish uchun qulay maskanni topish uchun Mini App ni oching yoki /places buyrug‘ini yuboring.",
    });
  }

  if (cmd === "/help") {
    return NextResponse.json({
      method: "sendMessage",
      text: "Mavjud buyruqlar: /start, /places, /pass, /bookings, /help. Tasdiqlangan hamkor xodimlari uchun: /occupancy",
    });
  }

  if (cmd === "/places") {
    const places = await listPlaces({ onlyAvailableSeats: true });
    const top = places.slice(0, 5).map((p) => `• ${p.name} (${p.district})`).join("\n");
    return NextResponse.json({
      method: "sendMessage",
      text: top ? `Hozir bo‘sh joyi bor maskanlar:\n${top}` : "Hozircha tasdiqlangan bo‘sh maskan topilmadi.",
    });
  }

  if (cmd === "/pass") {
    return NextResponse.json({
      method: "sendMessage",
      text: "Faol QR Study Pass kartangizni ILMJOY Mini App ichidagi 'Pass' bo‘limidan ochishingiz mumkin.",
    });
  }

  if (cmd === "/bookings") {
    return NextResponse.json({
      method: "sendMessage",
      text: "Bronlaringiz tarixi va holatini ILMJOY Mini App → Profil → Bronlarim orqali tekshiring.",
    });
  }

  if (cmd === "/occupancy" || text.startsWith("occ:")) {
    // Only verified partner staff (explicitly linked via TELEGRAM_PARTNER_STAFF_IDS or authenticated partner token) may update occupancy
    const allowedIds = (process.env.TELEGRAM_PARTNER_STAFF_IDS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!allowedIds.includes(String(tgUserId))) {
      return NextResponse.json(
        {
          error: "UNAUTHORIZED_PARTNER_ACTION",
          text: "Bandlikni faqat tasdiqlangan hamkor xodim o‘zgartira oladi.",
        },
        { status: 403 }
      );
    }

    const parts = text.split(/\s+/);
    const statusArg = parts[1] as "empty" | "moderate" | "full" | undefined;
    const placeIdArg = parts[2] ?? "demo-plc-01";
    if (!statusArg || !["empty", "moderate", "full"].includes(statusArg)) {
      return NextResponse.json({
        method: "sendMessage",
        text: "Bandlik holatini tanlang:",
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Bo‘sh", callback_data: "occ:empty" },
              { text: "O‘rtacha", callback_data: "occ:moderate" },
              { text: "To‘la", callback_data: "occ:full" },
            ],
          ],
        },
      });
    }

    const partnerActor = getDemoPresetActor("partner_staff", "demo-org-01");
    await updatePartnerOccupancy(partnerActor, {
      placeId: placeIdArg,
      status: statusArg,
    });
    return NextResponse.json({
      method: "sendMessage",
      text: `Bandlik holati '${statusArg}' ga yangilandi.`,
    });
  }

  return NextResponse.json({
    method: "sendMessage",
    text: "Buyruq tushunilmadi. /help yuboring.",
  });
}
