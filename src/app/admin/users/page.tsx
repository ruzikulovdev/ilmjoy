import React from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge, Card } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getAdminOverviewSnapshot } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const actor = await getCurrentSessionActor();
  const data = actor.role === "super_admin" ? await getAdminOverviewSnapshot(actor) : null;

  return (
    <AdminShell>
      {data && (
        <div className="space-y-4">
          <h1 className="text-2xl font-extrabold text-foreground">
            Waitlist & Foydalanuvchilar ({data.waitlist.length})
          </h1>
          {data.waitlist.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">
              Waitlistda hozircha haqiqiy ro‘yxatdan o‘tganlar yo‘q.
            </Card>
          ) : (
            <div className="space-y-2">
              {data.waitlist.map((w) => (
                <Card key={w.id} className="p-4 flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-bold text-foreground">{w.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {w.contact} • {w.city} • {w.interest}
                    </p>
                  </div>
                  <Badge variant="success">Rozilik tasdiqlangan</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
