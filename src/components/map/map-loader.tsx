"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/primitives";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { PlaceCategoryId } from "@/types/domain";

const DynamicTashkentMap = dynamic(
  () => import("@/components/map/tashkent-map").then((m) => m.TashkentMap),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-[430px] sm:h-[540px] w-full rounded-2xl" />
          <Skeleton className="h-[430px] sm:h-[540px] w-full rounded-2xl" />
        </div>
      </div>
    ),
  }
);

export function MapLoader({
  places,
  initialCategory = "all",
  initialDistrict = "all",
}: {
  places: PlaceWithDistance[];
  initialCategory?: PlaceCategoryId | "all";
  initialDistrict?: string;
}) {
  return (
    <DynamicTashkentMap
      places={places}
      initialCategory={initialCategory}
      initialDistrict={initialDistrict}
    />
  );
}
