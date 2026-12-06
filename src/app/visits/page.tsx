import React from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function VisitsPage() {
  const actor = await getCurrentSessionActor();
  const data = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Tashriflar tarixi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          QR Study Pass orqali tasdiqlangan check-in va yakunlangan tashriflar
        </p>
      </div>

      {data.visits.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="Hozircha tasdiqlangan tashriflar yo‘q"
          description="Bron qilib, hamkor QR Scannerda Check-in qilganingizdan so‘ng tashriflaringiz shu yerda ko‘rinadi."
          action={
            <Link
              href="/passes"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Study Passga o‘tish
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {data.visits.map((v) => (
            <Card key={v.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <Badge variant={v.status === "completed" ? "success" : "accent"}>
                  {v.status === "completed" ? "Yakunlangan" : "Faol tashrif"}
                </Badge>
                <Link
                  href={`/places/${v.placeSlug}`}
                  className="mt-1.5 block text-base font-bold text-foreground hover:text-primary"
                >
                  {v.placeName}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {v.date} ({v.startTime}–{v.endTime}) • {v.spaceName}
                </p>
              </div>
              <Link
                href={`/places/${v.placeSlug}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Baholash →
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
