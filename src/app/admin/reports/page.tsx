import React from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge, Card } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getAdminOverviewSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const actor = await getCurrentSessionActor();
  const data = actor.role === "super_admin" ? await getAdminOverviewSnapshot(actor) : null;

  return (
    <AdminShell>
      {data && (
        <div className="space-y-4">
          <h1 className="text-2xl font-extrabold text-foreground">Audit Logs & Hisobotlar</h1>
          <div className="space-y-2">
            {data.auditLogs.map((log) => (
              <Card key={log.id} className="p-3.5 text-xs flex flex-wrap justify-between gap-2">
                <div>
                  <Badge variant="outline" className="mr-2">
                    {log.action}
                  </Badge>
                  <span className="font-medium text-foreground">{log.summary}</span>
                </div>
                <span className="text-muted-foreground">
                  {log.actorUserId} ({log.actorRole})
                </span>
              </Card>
            ))}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
