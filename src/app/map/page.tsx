import React from "react";
import { MapLoader } from "@/components/map/map-loader";
import { listPlaces } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const places = await listPlaces();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Toshkent interaktiv xaritasi
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bandlik ranglari va klasterlar orqali yaqin maskanlarni toping (Demo koordinatalar)
        </p>
      </div>
      <MapLoader places={places} />
    </div>
  );
}
