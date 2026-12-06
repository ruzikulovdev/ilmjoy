import React from "react";
import { notFound } from "next/navigation";
import { PlaceDetailClient } from "@/components/places/place-detail-client";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getPlaceDetailBySlug, getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function PlaceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const actor = await getCurrentSessionActor();
  const [detail, userData] = await Promise.all([
    getPlaceDetailBySlug(slug),
    getUserDashboardData(actor.userId),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <PlaceDetailClient
      detail={detail}
      initiallyFavorited={userData.favoriteIds.includes(detail.place.id)}
    />
  );
}
