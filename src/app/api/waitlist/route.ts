import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { submitWaitlistEntry } from "@/lib/store/platform-store";

const WaitlistSchema = z.object({
  name: z.string().trim().min(2, "Ism kamida 2 ta belgi bo‘lishi kerak"),
  contact: z.string().trim().min(4, "Telefon raqami yoki Telegram username kiriting"),
  city: z.string().trim().min(2).default("Toshkent"),
  interest: z.string().trim().min(2, "Qiziqish yo‘nalishini tanlang"),
  consentGranted: z.boolean().refine((v) => v === true, "Shaxsiy ma’lumotlar roziligi shart"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = WaitlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const entry = await submitWaitlistEntry(parsed.data);
    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
