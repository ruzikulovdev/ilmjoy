import React from "react";
import { InvestorUnitEconomicsClient } from "@/components/investor/investor-client";
import { InvestorShell } from "@/components/investor/investor-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getInvestorDashboardSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function InvestorUnitEconomicsPage() {
  const actor = await getCurrentSessionActor();
  const isAuthorized = actor.role === "investor" || actor.role === "super_admin";
  const snapshot = isAuthorized ? await getInvestorDashboardSnapshot(actor) : null;

  return (
    <InvestorShell>
      {snapshot && <InvestorUnitEconomicsClient scenarios={snapshot.scenarios} />}
    </InvestorShell>
  );
}
