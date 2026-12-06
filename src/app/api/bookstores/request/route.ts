import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { submitBookAvailabilityRequest } from "@/lib/store/platform-store";

const BookReqSchema = z.object({
  placeId: z.string().min(1),
  bookTitle: z.string().trim().min(2),
  authorOrIsbn: z.string().trim().optional().default(""),
  requesterName: z.string().trim().min(2),
  requesterContact: z.string().trim().min(4),
  consentGranted: z.boolean(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = BookReqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const request = await submitBookAvailabilityRequest(parsed.data);
    return NextResponse.json({ request }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
