import React from "react";
import { notFound } from "next/navigation";
import { ExploreClient } from "@/components/explore/explore-client";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData, listPlaces } from "@/lib/store/platform-store";
import type { PlaceCategoryId } from "@/types/domain";

export const dynamic = "force-dynamic";

const SLUG_TO_CATEGORY: Record<string, PlaceCategoryId> = {
  kutubxonalar: "library",
  library: "library",
  "oquv-markazlari": "education_center",
  education_center: "education_center",
  universitetlar: "university",
  university: "university",
  "kitob-dokonlari": "bookstore",
  bookstore: "bookstore",
  kovorkinglar: "coworking",
  coworking: "coworking",
  "study-cafe": "study_cafe",
  study_cafe: "study_cafe",
  "boshqa-maskanlar": "other",
  other: "other",
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = SLUG_TO_CATEGORY[slug];
  if (!cat) {
    notFound();
  }

  const actor = await getCurrentSessionActor();
  const [places, userData] = await Promise.all([
    listPlaces(),
    getUserDashboardData(actor.userId),
  ]);

  return (
    <ExploreClient
      places={places}
      initialFavoriteIds={userData.favoriteIds}
      initialCategory={cat}
    />
  );
}
