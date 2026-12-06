import type { SessionActor, UserRole } from "@/types/domain";

export type AppPermissionAction =
  | "browse_places"
  | "submit_waitlist"
  | "create_booking"
  | "cancel_own_booking"
  | "view_own_passes"
  | "submit_community_occupancy"
  | "submit_review"
  | "submit_lead"
  | "update_partner_occupancy"
  | "verify_qr_checkin"
  | "manage_partner_bookings"
  | "manage_partner_org"
  | "view_partner_analytics"
  | "view_consented_leads"
  | "view_investor_summary"
  | "view_pii"
  | "admin_manage_places"
  | "admin_verify_places"
  | "admin_import_csv"
  | "admin_view_audit_logs"
  | "admin_manage_settings";

const ROLE_ACTIONS: Record<UserRole, Set<AppPermissionAction>> = {
  guest: new Set(["browse_places", "submit_waitlist"]),
  user: new Set([
    "browse_places",
    "submit_waitlist",
    "create_booking",
    "cancel_own_booking",
    "view_own_passes",
    "submit_community_occupancy",
    "submit_review",
    "submit_lead",
  ]),
  partner_staff: new Set([
    "browse_places",
    "submit_waitlist",
    "update_partner_occupancy",
    "verify_qr_checkin",
    "manage_partner_bookings",
  ]),
  partner_admin: new Set([
    "browse_places",
    "submit_waitlist",
    "update_partner_occupancy",
    "verify_qr_checkin",
    "manage_partner_bookings",
    "manage_partner_org",
    "view_partner_analytics",
    "view_consented_leads",
  ]),
  investor: new Set(["browse_places", "view_investor_summary"]),
  super_admin: new Set([
    "browse_places",
    "submit_waitlist",
    "create_booking",
    "cancel_own_booking",
    "view_own_passes",
    "submit_community_occupancy",
    "submit_review",
    "submit_lead",
    "update_partner_occupancy",
    "verify_qr_checkin",
    "manage_partner_bookings",
    "manage_partner_org",
    "view_partner_analytics",
    "view_consented_leads",
    "view_investor_summary",
    "view_pii",
    "admin_manage_places",
    "admin_verify_places",
    "admin_import_csv",
    "admin_view_audit_logs",
    "admin_manage_settings",
  ]),
};

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
}

export function checkPermission(
  actor: SessionActor,
  action: AppPermissionAction,
  options?: {
    targetOrganizationId?: string | null;
    targetIsDemo?: boolean;
    requireProductionAdmin?: boolean;
  }
): PermissionCheckResult {
  if (!ROLE_ACTIONS[actor.role]?.has(action)) {
    return { allowed: false, reason: `Role '${actor.role}' is not authorized for '${action}'.` };
  }

  // Demo roles NEVER gain real production super_admin rights or mutate production records.
  if (actor.isDemoSession) {
    if (options?.requireProductionAdmin) {
      return {
        allowed: false,
        reason: "Demo session cannot execute production admin mutations.",
      };
    }
    if (options?.targetIsDemo === false && action !== "browse_places" && action !== "submit_waitlist") {
      return {
        allowed: false,
        reason: "Demo session is isolated and cannot modify non-demo records.",
      };
    }
  }

  // Partner tenant isolation
  const isPartnerScopedAction =
    action === "update_partner_occupancy" ||
    action === "verify_qr_checkin" ||
    action === "manage_partner_bookings" ||
    action === "manage_partner_org" ||
    action === "view_partner_analytics" ||
    action === "view_consented_leads";

  if (isPartnerScopedAction && actor.role !== "super_admin") {
    if (!actor.organizationId) {
      return { allowed: false, reason: "Partner actor has no bound organizationId." };
    }
    if (options?.targetOrganizationId && actor.organizationId !== options.targetOrganizationId) {
      return {
        allowed: false,
        reason: "Cross-tenant access denied: organization mismatch.",
      };
    }
  }

  // Investor PII hard block
  if (actor.role === "investor" && action === "view_pii") {
    return { allowed: false, reason: "Investor role has zero access to personal user data." };
  }

  return { allowed: true };
}
