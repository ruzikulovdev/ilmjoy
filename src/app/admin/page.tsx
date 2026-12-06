import React from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge, Card } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getAdminOverviewSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const actor = await getCurrentSessionActor();
  const data = actor.role === "super_admin" ? await getAdminOverviewSnapshot(actor) : null;

  return (
    <AdminShell>
      {data && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Super Admin Boshqaruvi</h1>
            <p className="text-sm text-muted-foreground">
              Obyektlar moderatsiyasi, hamkorlar tasdig‘i, CSV import va audit jurnali
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Jami obyektlar</p>
              <p className="mt-1 text-2xl font-extrabold">{data.places.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Real Waitlist</p>
              <p className="mt-1 text-2xl font-extrabold text-primary">{data.waitlist.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Hamkorlik arizalari</p>
              <p className="mt-1 text-2xl font-extrabold">{data.partnerApplications.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Demo Bronlar</p>
              <p className="mt-1 text-2xl font-extrabold">{data.bookings.length}</p>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="text-base font-bold text-foreground mb-3">Oxirgi Audit Loglar</h2>
            <div className="space-y-2 text-xs">
              {data.auditLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3"
                >
                  <div>
                    <Badge variant="outline" className="mr-2">
                      {log.action}
                    </Badge>
                    <span className="font-medium text-foreground">{log.summary}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {log.actorRole} • {log.isDemo ? "DEMO" : "ACTUAL"}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </AdminShell>
  );
}
