import { describe, expect, it } from "vitest";
import { checkPermission } from "@/lib/domain/permissions";
import type { SessionActor } from "@/types/domain";

describe("RBAC Permissions & Isolation", () => {
  const guest: SessionActor = {
    userId: "g-1",
    displayName: "Guest",
    role: "guest",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  };
  const partnerA: SessionActor = {
    userId: "p-1",
    displayName: "Partner A",
    role: "partner_admin",
    organizationId: "demo-org-01",
    isDemoSession: true,
    authMode: "demo",
  };
  const investor: SessionActor = {
    userId: "inv-1",
    displayName: "Investor",
    role: "investor",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  };
  const demoAdmin: SessionActor = {
    userId: "adm-1",
    displayName: "Demo Admin",
    role: "super_admin",
    organizationId: null,
    isDemoSession: true,
    authMode: "demo",
  };

  it("blocks guest from creating bookings or accessing admin", () => {
    expect(checkPermission(guest, "create_booking").allowed).toBe(false);
    expect(checkPermission(guest, "admin_manage_places").allowed).toBe(false);
  });

  it("enforces cross-tenant organization isolation for partners", () => {
    expect(
      checkPermission(partnerA, "update_partner_occupancy", {
        targetOrganizationId: "demo-org-01",
        targetIsDemo: true,
      }).allowed
    ).toBe(true);

    expect(
      checkPermission(partnerA, "update_partner_occupancy", {
        targetOrganizationId: "demo-org-02",
        targetIsDemo: true,
      }).allowed
    ).toBe(false);
  });

  it("blocks investor from PII and blocks demo admin from production mutations", () => {
    expect(checkPermission(investor, "view_investor_summary").allowed).toBe(true);
    expect(checkPermission(investor, "view_pii").allowed).toBe(false);
    expect(
      checkPermission(demoAdmin, "admin_manage_places", { requireProductionAdmin: true }).allowed
    ).toBe(false);
  });
});
