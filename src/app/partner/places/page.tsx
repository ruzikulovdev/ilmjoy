import React from "react";
import Link from "next/link";
import { OccupancyBadge } from "@/components/places/occupancy-badge";
import { PartnerShell } from "@/components/partner/partner-shell";
import { Badge, Card } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getPartnerDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PartnerPlacesPage() {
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
          <h1 className="text-2xl font-extrabold text-foreground">Tashkilot filiallari</h1>
          <div className="grid gap-4 md:grid-cols-2">
            {data.places.map((p) => (
              <Card key={p.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="success">{p.partnerStatus}</Badge>
                  <span className="text-xs text-muted-foreground">{p.district}</span>
                </div>
                <h2 className="text-base font-bold text-foreground">{p.name}</h2>
                <p className="text-xs text-muted-foreground">{p.address}</p>
                <OccupancyBadge status={p.occupancyStatus} source={p.occupancySource} showSource />
                <Link
                  href={`/places/${p.slug}`}
                  className="inline-block pt-2 text-xs font-semibold text-primary hover:underline"
                >
                  Ommaviy profilni ko‘rish →
                </Link>
              </Card>
            ))}
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
