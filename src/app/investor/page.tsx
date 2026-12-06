import React from "react";
import { InvestorOverviewClient } from "@/components/investor/investor-client";
import { InvestorShell } from "@/components/investor/investor-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getInvestorDashboardSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function InvestorPage() {
  const actor = await getCurrentSessionActor();
  const isAuthorized = actor.role === "investor" || actor.role === "super_admin";
  const snapshot = isAuthorized ? await getInvestorDashboardSnapshot(actor) : null;

  return (
    <InvestorShell>
      {snapshot && <InvestorOverviewClient snapshot={snapshot} />}
    </InvestorShell>
  );
}
