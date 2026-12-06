import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  createAtomicBookingWithPass,
  getUserDashboardData,
} from "@/lib/store/platform-store";

const CreateBookingSchema = z.object({
  placeId: z.string().min(1),
  spaceId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  quotaId: z.string().nullable().optional(),
  notes: z.string().max(250).optional(),
});

export async function GET() {
  try {
    const actor = await getCurrentSessionActor();
    const data = await getUserDashboardData(actor.userId);
    return NextResponse.json({
      bookings: data.bookings,
      passes: data.passes,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = CreateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const created = await createAtomicBookingWithPass(actor, parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
