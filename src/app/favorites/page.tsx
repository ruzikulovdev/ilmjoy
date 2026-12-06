import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { PlaceCard } from "@/components/places/place-card";
import { EmptyState } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData, listPlaces } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const actor = await getCurrentSessionActor();
  const [userData, allPlaces] = await Promise.all([
    getUserDashboardData(actor.userId),
    listPlaces(),
  ]);

  const favPlaces = allPlaces.filter((p) => userData.favoriteIds.includes(p.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Sevimli maskanlar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tez-tez foydalanadigan kutubxona va kovorkinglaringiz
        </p>
      </div>

      {favPlaces.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Sevimlilar ro‘yxati bo‘sh"
          description="Maskan kartasidagi yurakcha tugmasini bosib saqlab qo‘ying."
          action={
            <Link
              href="/explore"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Katalogga o‘tish
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favPlaces.map((p) => (
            <PlaceCard key={p.id} place={p} isFavorited />
          ))}
        </div>
      )}
    </div>
  );
}
