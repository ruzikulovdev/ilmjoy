import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEMO_SESSION_COOKIE,
  getCurrentSessionActor,
  getDemoPresetActor,
  serializeDemoSessionCookie,
} from "@/lib/auth/session";
import { resetDemoEnvironment } from "@/lib/store/platform-store";

const SessionActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("switch_role"),
    role: z.enum([
      "guest",
      "user",
      "partner_staff",
      "partner_admin",
      "super_admin",
      "investor",
    ]),
    organizationId: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal("reset_demo"),
  }),
]);

export async function GET() {
  const actor = await getCurrentSessionActor();
  return NextResponse.json({ actor });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SessionActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (parsed.data.action === "reset_demo") {
      const actor = await getCurrentSessionActor();
      await resetDemoEnvironment(actor);
      return NextResponse.json({ ok: true, reset: true });
    }

    const nextActor = getDemoPresetActor(parsed.data.role, parsed.data.organizationId);
    const res = NextResponse.json({ ok: true, actor: nextActor });
    res.cookies.set(DEMO_SESSION_COOKIE, serializeDemoSessionCookie(nextActor), {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
