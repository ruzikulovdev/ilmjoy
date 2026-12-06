import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getInvestorDashboardSnapshot } from "@/lib/store/platform-store";

export async function GET() {
  try {
    const actor = await getCurrentSessionActor();
    const snapshot = await getInvestorDashboardSnapshot(actor);
    return NextResponse.json({ snapshot });
  } catch (err) {
    return handleApiError(err);
  }
}
