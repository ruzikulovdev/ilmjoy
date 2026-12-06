import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getCsvTemplateContent, previewPlacesImport } from "@/lib/domain/csv-import";
import { checkPermission } from "@/lib/domain/permissions";
import { commitAdminPlacesImport, listPlaces } from "@/lib/store/platform-store";

const ImportRequestSchema = z.object({
  mode: z.enum(["preview", "commit"]),
  format: z.enum(["csv", "json"]),
  rawInput: z.string().min(2),
  filename: z.string().default("places-import.csv"),
  sourceLabel: z.string().default("Admin import"),
  skipDuplicates: z.boolean().default(true),
  mergeRowNumbers: z.array(z.number().int().positive()).optional(),
  targetScope: z.enum(["demo", "actual"]).optional(),
});

export async function GET() {
  const csv = getCsvTemplateContent();
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ilmjoy-places-template.csv"',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = ImportRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const perm = checkPermission(actor, "admin_import_csv", {
      targetIsDemo: parsed.data.targetScope !== "actual",
      requireProductionAdmin: parsed.data.targetScope === "actual",
    });
    if (!perm.allowed) {
      return NextResponse.json({ error: perm.reason, code: "FORBIDDEN" }, { status: 403 });
    }

    if (parsed.data.mode === "preview") {
      const existing = await listPlaces({ includeDrafts: true, includeDemo: true });
      const preview = previewPlacesImport(parsed.data.rawInput, parsed.data.format, existing);
      return NextResponse.json({ preview });
    }

    const result = await commitAdminPlacesImport(actor, {
      rawInput: parsed.data.rawInput,
      format: parsed.data.format,
      filename: parsed.data.filename,
      sourceLabel: parsed.data.sourceLabel,
      skipDuplicates: parsed.data.skipDuplicates,
      mergeRowNumbers: parsed.data.mergeRowNumbers,
      targetScope: parsed.data.targetScope,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
