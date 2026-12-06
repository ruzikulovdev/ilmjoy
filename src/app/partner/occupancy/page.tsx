import React from "react";
import { PartnerQuickOccupancyWidget } from "@/components/partner/partner-client";
import { PartnerShell } from "@/components/partner/partner-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getPartnerDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PartnerOccupancyPage() {
  const actor = await getCurrentSessionActor();
  const isAuthorized =
    actor.role === "partner_staff" ||
    actor.role === "partner_admin" ||
    actor.role === "super_admin";
  const data = isAuthorized ? await getPartnerDashboardData(actor) : null;

  return (
    <PartnerShell>
      {data && (
        <div className="space-y-4">
          <h1 className="text-2xl font-extrabold text-foreground">Bandlikni yangilash</h1>
          <PartnerQuickOccupancyWidget places={data.places} />
        </div>
      )}
    </PartnerShell>
  );
}
