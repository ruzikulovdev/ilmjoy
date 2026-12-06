import React from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { StudyPassCard } from "@/components/pass/study-pass-card";
import { EmptyState } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PassesPage() {
  const actor = await getCurrentSessionActor();
  const data = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Mening Study Passlarim
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kirishda hamkor xodimga QR kodni ko‘rsating
        </p>
      </div>

      {data.passes.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title="Study Pass hali yaratilmagan"
          description="Maskanni tanlab joy bron qiling — darhol QR Study Pass shakllanadi."
          action={
            <Link
              href="/places/markaziy-mutolaa-zali-demo"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Demo maskanda bron qilish
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.passes.map((pass) => (
            <StudyPassCard key={pass.id} pass={pass} />
          ))}
        </div>
      )}
    </div>
  );
}
