import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { cancelUserBooking, checkOutPassOrBooking, markBookingNoShow } from "@/lib/store/platform-store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getCurrentSessionActor();
    const { id } = await context.params;
    let action = "cancel";
    try {
      const body = await req.json();
      if (body?.action === "checkout") action = "checkout";
      if (body?.action === "no_show") action = "no_show";
    } catch {
      // empty body defaults to cancel
    }

    if (action === "checkout") {
      const result = await checkOutPassOrBooking(actor, id);
      return NextResponse.json(result);
    }

    if (action === "no_show") {
      const result = await markBookingNoShow(actor, id);
      return NextResponse.json(result);
    }

    const result = await cancelUserBooking(actor, id);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
