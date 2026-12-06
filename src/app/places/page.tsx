import React from "react";
import { ExploreClient } from "@/components/explore/explore-client";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData, listPlaces } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PlacesPage() {
  const actor = await getCurrentSessionActor();
  const [places, userData] = await Promise.all([
    listPlaces(),
    getUserDashboardData(actor.userId),
  ]);

  return <ExploreClient places={places} initialFavoriteIds={userData.favoriteIds} />;
}
