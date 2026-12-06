import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  submitCommunityOccupancyReport,
  updatePartnerOccupancy,
} from "@/lib/store/platform-store";

const OccupancyPayloadSchema = z.object({
  mode: z.enum(["partner", "community"]).default("partner"),
  placeId: z.string().min(1),
  status: z.enum(["empty", "moderate", "full", "unknown"]),
  availableSeats: z.number().int().min(0).nullable().optional(),
  note: z.string().max(240).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = OccupancyPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.mode === "community") {
      if (parsed.data.status === "unknown") {
        return NextResponse.json({ error: "Noto‘g‘ri holat" }, { status: 400 });
      }
      const res = await submitCommunityOccupancyReport(actor, {
        placeId: parsed.data.placeId,
        status: parsed.data.status,
      });
      return NextResponse.json(res);
    }

    const res = await updatePartnerOccupancy(actor, {
      placeId: parsed.data.placeId,
      status: parsed.data.status,
      availableSeats: parsed.data.availableSeats,
      note: parsed.data.note,
    });
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
