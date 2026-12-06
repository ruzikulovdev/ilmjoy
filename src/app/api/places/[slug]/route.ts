import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api/error-response";
import { getPlaceDetailBySlug } from "@/lib/store/platform-store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const detail = await getPlaceDetailBySlug(slug);
    if (!detail) {
      return NextResponse.json({ error: "Maskan topilmadi" }, { status: 404 });
    }
    return NextResponse.json(detail);
  } catch (err) {
    return handleApiError(err);
  }
}
