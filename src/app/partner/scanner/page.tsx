import React from "react";
import { PartnerQrScannerWidget } from "@/components/partner/partner-client";
import { PartnerShell } from "@/components/partner/partner-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getPartnerDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PartnerScannerPage() {
  const actor = await getCurrentSessionActor();
  const isAuthorized =
    actor.role === "partner_staff" ||
    actor.role === "partner_admin" ||
    actor.role === "super_admin";
  const data = isAuthorized ? await getPartnerDashboardData(actor) : null;

  return (
    <PartnerShell>
      {data && <PartnerQrScannerWidget passes={data.passes} bookings={data.bookings} />}
    </PartnerShell>
  );
}
