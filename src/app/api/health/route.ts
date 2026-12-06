import { NextResponse } from "next/server";
import { BRAND_CONFIG } from "@/config/brand";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  return NextResponse.json({
    ok: true,
    brand: BRAND_CONFIG.name,
    isTemporaryBrand: BRAND_CONFIG.isTemporaryName,
    timezone: BRAND_CONFIG.timezone,
    currency: BRAND_CONFIG.currency.code,
    supabaseConfigured: isSupabaseConfigured(),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
    mode: isSupabaseConfigured() ? "supabase" : "demo",
  });
}
