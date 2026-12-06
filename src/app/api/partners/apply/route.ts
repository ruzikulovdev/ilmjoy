import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { submitPartnerApplication } from "@/lib/store/platform-store";

const PartnerApplySchema = z.object({
  organizationName: z.string().trim().min(2),
  category: z.enum([
    "library",
    "university",
    "bookstore",
    "education_center",
    "coworking",
    "study_cafe",
    "other",
  ]),
  branchesCount: z.coerce.number().int().min(1).max(500),
  contactPerson: z.string().trim().min(2),
  contactInfo: z.string().trim().min(4),
  partnershipType: z.string().trim().min(2),
  notes: z.string().trim().max(1000).optional().default(""),
  loiSigned: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PartnerApplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const application = await submitPartnerApplication(parsed.data);
    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
