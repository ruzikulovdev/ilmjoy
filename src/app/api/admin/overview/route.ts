import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  adminCreateOrVerifyPlace,
  getAdminOverviewSnapshot,
  reviewPartnerApplication,
  updateSystemSettings,
} from "@/lib/store/platform-store";

const AdminPatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("verify_place"),
    placeId: z.string().min(1),
    verificationStatus: z.enum([
      "draft",
      "listed",
      "verified",
      "active_partner",
      "suspended",
      "archived",
    ]),
    partnerStatus: z.enum(["none", "pilot", "active_partner"]).optional(),
    loiVerified: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("review_partner_app"),
    applicationId: z.string().min(1),
    status: z.enum(["submitted", "reviewing", "approved", "rejected"]),
    loiSigned: z.boolean(),
  }),
  z.object({
    action: z.literal("update_settings"),
    freshnessMinutes: z.number().int().min(1).max(120).optional(),
    agingMinutes: z.number().int().min(5).max(360).optional(),
    allowCommunityReporting: z.boolean().optional(),
    communityRateLimitMinutes: z.number().int().min(1).max(120).optional(),
  }),
]);

export async function GET() {
  try {
    const actor = await getCurrentSessionActor();
    const snapshot = await getAdminOverviewSnapshot(actor);
    return NextResponse.json({ actor, ...snapshot });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = AdminPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.action === "verify_place") {
      const place = await adminCreateOrVerifyPlace(actor, {
        action: "verify",
        placeId: parsed.data.placeId,
        verificationStatus: parsed.data.verificationStatus,
        partnerStatus: parsed.data.partnerStatus,
        loiVerified: parsed.data.loiVerified,
      });
      return NextResponse.json({ place });
    }

    if (parsed.data.action === "review_partner_app") {
      const application = await reviewPartnerApplication(actor, {
        applicationId: parsed.data.applicationId,
        status: parsed.data.status,
        loiSigned: parsed.data.loiSigned,
      });
      return NextResponse.json({ application });
    }

    const settings = await updateSystemSettings(actor, {
      freshnessMinutes: parsed.data.freshnessMinutes,
      agingMinutes: parsed.data.agingMinutes,
      allowCommunityReporting: parsed.data.allowCommunityReporting,
      communityRateLimitMinutes: parsed.data.communityRateLimitMinutes,
    });
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
