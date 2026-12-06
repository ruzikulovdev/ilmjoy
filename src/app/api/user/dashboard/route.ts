import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  clearUserDemoPersonalData,
  getUserDashboardData,
  submitPlaceReview,
  toggleUserFavorite,
} from "@/lib/store/platform-store";

const UserActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_favorite"),
    placeId: z.string().min(1),
  }),
  z.object({
    action: z.literal("submit_review"),
    placeId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    quietnessRating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(500),
  }),
  z.object({
    action: z.literal("clear_my_demo_data"),
  }),
]);

export async function GET() {
  try {
    const actor = await getCurrentSessionActor();
    const data = await getUserDashboardData(actor.userId);
    return NextResponse.json({ actor, ...data });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = UserActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.action === "toggle_favorite") {
      const res = await toggleUserFavorite(actor.userId, parsed.data.placeId);
      return NextResponse.json(res);
    }

    if (parsed.data.action === "clear_my_demo_data") {
      const res = await clearUserDemoPersonalData(actor);
      return NextResponse.json(res);
    }

    const review = await submitPlaceReview(actor, parsed.data);
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
