import React from "react";
import { AdminVerificationClient } from "@/components/admin/admin-client";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getAdminOverviewSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function AdminVerificationPage() {
  const actor = await getCurrentSessionActor();
  const data = actor.role === "super_admin" ? await getAdminOverviewSnapshot(actor) : null;

  return (
    <AdminShell>{data && <AdminVerificationClient initialPlaces={data.places} />}</AdminShell>
  );
}
