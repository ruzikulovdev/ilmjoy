import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyTelegramInitData } from "@/lib/domain/telegram";

const TelegramAuthSchema = z.object({
  initData: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = TelegramAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing initData" }, { status: 400 });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const result = verifyTelegramInitData(parsed.data.initData, botToken);
  if (!result.valid) {
    return NextResponse.json(
      { ok: false, error: result.reason ?? "Unauthorized Telegram initData" },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    user: result.user,
    authDate: result.authDate,
  });
}
