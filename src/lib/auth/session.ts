import { cookies } from "next/headers";
import type { SessionActor, UserRole } from "@/types/domain";

export const DEMO_SESSION_COOKIE = "ilmjoy_demo_session";

const DEMO_ACTOR_PRESETS: Record<UserRole, SessionActor> = {
  guest: {
    userId: "demo-guest-01",
    displayName: "Mehmon (Demo)",
    role: "guest",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  },
  user: {
    userId: "demo-user-01",
    displayName: "Aziza Karimova (Demo)",
    role: "user",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  },
  partner_staff: {
    userId: "demo-staff-01",
    displayName: "Hamkor Xodim (Demo)",
    role: "partner_staff",
    organizationId: "demo-org-01",
    isDemoSession: true,
    authMode: "demo",
  },
  partner_admin: {
    userId: "demo-partner-admin-01",
    displayName: "Hamkor Admin (Demo)",
    role: "partner_admin",
    organizationId: "demo-org-01",
    isDemoSession: true,
    authMode: "demo",
  },
  super_admin: {
    userId: "demo-admin-01",
    displayName: "Demo Moderator",
    role: "super_admin",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  },
  investor: {
    userId: "demo-investor-01",
    displayName: "Investor Ko‘ruvchi (Demo)",
    role: "investor",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  },
};

export function getDemoPresetActor(role: UserRole = "user", organizationId?: string | null): SessionActor {
  const base = DEMO_ACTOR_PRESETS[role] ?? DEMO_ACTOR_PRESETS.user;
  if ((role === "partner_staff" || role === "partner_admin") && organizationId) {
    return { ...base, organizationId };
  }
  return base;
}

export function serializeDemoSessionCookie(actor: SessionActor): string {
  return encodeURIComponent(
    JSON.stringify({
      userId: actor.userId,
      displayName: actor.displayName,
      role: actor.role,
      organizationId: actor.organizationId,
    })
  );
}

export function parseDemoSessionCookie(raw: string | undefined): SessionActor | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<SessionActor>;
    if (!parsed.role || !(parsed.role in DEMO_ACTOR_PRESETS)) {
      return null;
    }
    return {
      userId: parsed.userId || DEMO_ACTOR_PRESETS[parsed.role].userId,
      displayName: parsed.displayName || DEMO_ACTOR_PRESETS[parsed.role].displayName,
      role: parsed.role,
      organizationId: parsed.organizationId ?? DEMO_ACTOR_PRESETS[parsed.role].organizationId,
      isDemoSession: true,
      authMode: "demo",
    };
  } catch {
    return null;
  }
}

export async function getCurrentSessionActor(): Promise<SessionActor> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
    const parsed = parseDemoSessionCookie(raw);
    if (parsed) return parsed;
  } catch {
    // Outside request context (e.g., static build or unit test)
  }
  return DEMO_ACTOR_PRESETS.user;
}
