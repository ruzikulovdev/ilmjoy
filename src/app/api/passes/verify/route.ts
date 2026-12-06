import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { checkOutPassOrBooking, verifyAndCheckInPass } from "@/lib/store/platform-store";

const VerifySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("checkin"),
    qrToken: z.string().min(10),
    partnerPlaceId: z.string().optional(),
  }),
  z.object({
    action: z.literal("checkout"),
    bookingId: z.string().min(1),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.action === "checkout") {
      const res = await checkOutPassOrBooking(actor, parsed.data.bookingId);
      return NextResponse.json(res);
    }

    const res = await verifyAndCheckInPass(actor, {
      qrToken: parsed.data.qrToken,
      partnerPlaceId: parsed.data.partnerPlaceId,
    });
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
