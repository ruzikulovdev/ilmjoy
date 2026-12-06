import React from "react";
import { Bell } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";
import { formatRelativeTimeUz } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const actor = await getCurrentSessionActor();
  const data = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Bildirishnomalar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bronlar, QR Study Pass va bandlik yangilanishlari
        </p>
      </div>

      {data.notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Bildirishnomalar yo‘q"
          description="Yangi bron yoki check-in xabarlari shu yerda ko‘rsatiladi."
        />
      ) : (
        <div className="space-y-3">
          {data.notifications.map((n) => (
            <Card key={n.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline">{n.kind}</Badge>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTimeUz(n.createdAt)}
                </span>
              </div>
              <h2 className="mt-2 text-sm font-bold text-foreground">{n.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
