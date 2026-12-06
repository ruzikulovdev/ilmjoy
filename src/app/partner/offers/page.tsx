import React from "react";
import { PartnerOffersClient } from "@/components/partner/partner-client";
import { PartnerShell } from "@/components/partner/partner-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getPartnerDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PartnerOffersPage() {
  const actor = await getCurrentSessionActor();
  const isAuthorized =
    actor.role === "partner_staff" ||
    actor.role === "partner_admin" ||
    actor.role === "super_admin";
  const data = isAuthorized ? await getPartnerDashboardData(actor) : null;

  return (
    <PartnerShell>
      {data && (
        <PartnerOffersClient
          places={data.places}
          initialQuotas={data.quotas}
          initialOffers={data.offers}
        />
      )}
    </PartnerShell>
  );
}
