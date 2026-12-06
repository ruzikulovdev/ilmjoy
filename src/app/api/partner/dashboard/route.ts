import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  createPartnerCourse,
  createPartnerQuota,
  getPartnerDashboardData,
} from "@/lib/store/platform-store";

const PartnerActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_quota"),
    placeId: z.string().min(1),
    title: z.string().trim().min(3),
    programTag: z.enum(["30_days_30_places", "university_guest", "partner_offer"]),
    dailyQuota: z.coerce.number().int().min(1).max(200),
    timeWindow: z.string().trim().min(5),
    maxDurationMinutes: z.coerce.number().int().min(30).max(480),
    newUsersOnly: z.boolean().default(false),
    cancellationRule: z.string().trim().default("1 soat oldin bekor qilish"),
  }),
  z.object({
    action: z.literal("create_course"),
    placeId: z.string().min(1),
    title: z.string().trim().min(3),
    direction: z.string().trim().min(2),
    durationText: z.string().trim().min(2),
    priceUzs: z.number().int().min(0).nullable().default(null),
    format: z.enum(["offline", "hybrid", "online"]).default("offline"),
    hasTrialLesson: z.boolean().default(true),
    hasMockExam: z.boolean().default(false),
  }),
]);

export async function GET() {
  try {
    const actor = await getCurrentSessionActor();
    const data = await getPartnerDashboardData(actor);
    return NextResponse.json({ actor, ...data });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = PartnerActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.action === "create_quota") {
      const quota = await createPartnerQuota(actor, parsed.data);
      return NextResponse.json({ quota }, { status: 201 });
    }

    const course = await createPartnerCourse(actor, parsed.data);
    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
