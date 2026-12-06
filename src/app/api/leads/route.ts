import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { submitLeadWithConsent, updatePartnerLeadStatus } from "@/lib/store/platform-store";

const SubmitLeadSchema = z.object({
  placeId: z.string().min(1),
  courseId: z.string().nullable().optional(),
  applicantName: z.string().trim().min(2),
  contactValue: z.string().trim().min(4),
  preferredTime: z.string().trim().min(2),
  leadType: z.enum(["course_inquiry", "trial_lesson", "mock_exam", "university_guest_pass"]),
  consentGranted: z.boolean(),
  isMinor: z.boolean().default(false),
  guardianConsentGranted: z.boolean().default(false),
});

const UpdateLeadSchema = z.object({
  leadId: z.string().min(1),
  status: z.enum(["new", "contacted", "trial_booked", "attended", "converted", "rejected"]),
});

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = SubmitLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const lead = await submitLeadWithConsent(actor, parsed.data);
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = UpdateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const lead = await updatePartnerLeadStatus(actor, parsed.data.leadId, parsed.data.status);
    return NextResponse.json({ lead });
  } catch (err) {
    return handleApiError(err);
  }
}
