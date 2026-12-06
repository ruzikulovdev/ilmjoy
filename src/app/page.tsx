import React from "react";
import { HomeClient } from "@/components/home/home-client";
import { getCurrentSessionActor } from "@/lib/auth/session";
import {
  getInvestorDashboardSnapshot,
  getUserDashboardData,
  listPlaces,
  listProgramAndCatalogResources,
} from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const actor = await getCurrentSessionActor();
  const [places, resources, userData, investorSnap] = await Promise.all([
    listPlaces(),
    listProgramAndCatalogResources(),
    getUserDashboardData(actor.userId),
    getInvestorDashboardSnapshot({
      userId: "sys-investor-read",
      displayName: "Summary",
      role: "investor",
      organizationId: null,
      isDemoSession: true,
      authMode: "demo",
    }),
  ]);

  return (
    <HomeClient
      initialPlaces={places}
      initialOffers={resources.offers}
      initialFavoriteIds={userData.favoriteIds}
      waitlistCount={investorSnap.actual.waitlistCount}
    />
  );
}
