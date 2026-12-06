"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { TASHKENT_DISTRICTS } from "@/config/brand";
import { PlaceCard } from "@/components/places/place-card";
import { useApp } from "@/components/providers/app-provider";
import { Button, EmptyState, Input, Select } from "@/components/ui/primitives";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { PlaceCategoryId } from "@/types/domain";

interface ExploreClientProps {
  places: PlaceWithDistance[];
  initialFavoriteIds: string[];
  initialQuery?: string;
  initialCategory?: PlaceCategoryId | "all";
  initialFree?: boolean;
}

export function ExploreClient({
  places,
  initialFavoriteIds,
  initialQuery = "",
  initialCategory = "all",
  initialFree = false,
}: ExploreClientProps) {
  const { t } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<PlaceCategoryId | "all">(initialCategory);
  const [district, setDistrict] = useState("all");
  const [onlyFree, setOnlyFree] = useState(initialFree);
  const [onlyOpenNow, setOnlyOpenNow] = useState(false);
  const [onlyHasSeats, setOnlyHasSeats] = useState(false);
  const [onlyWifi, setOnlyWifi] = useState(false);
  const [onlyStudyPass, setOnlyStudyPass] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(initialFavoriteIds);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return places.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (district !== "all" && p.district !== district) return false;
      if (onlyFree && p.freeOrPaid !== "free") return false;
      if (onlyOpenNow && !p.isOpenNow) return false;
      if (onlyHasSeats && p.effectiveOccupancy !== "empty" && p.effectiveOccupancy !== "moderate") {
        return false;
      }
      if (onlyWifi && p.wifiAvailability !== true) return false;
      if (onlyStudyPass && !p.qrPassSupported) return false;
      if (q) {
        const hay = `${p.name} ${p.district} ${p.address} ${p.category} ${p.secondaryCategories.join(" ")} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    category,
    district,
    onlyFree,
    onlyHasSeats,
    onlyOpenNow,
    onlyStudyPass,
    onlyWifi,
    places,
    query,
  ]);

  const handleToggleFavorite = async (placeId: string) => {
    const res = await fetch("/api/user/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_favorite", placeId }),
    });
    if (res.ok) {
      const data = await res.json();
      setFavoriteIds(data.favoriteIds);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Toshkent o‘quv maskanlari katalogi
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Barcha 12 tuman va 7 ta kategoriya bo‘yicha qidiruv (Demo dataset: {places.length} ta obyekt)
        </p>
      </div>

      <div className="surface-card rounded-2xl p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="pl-10"
            />
          </div>
          <Select
            aria-label="Kategoriya"
            value={category}
            onChange={(e) => setCategory(e.target.value as PlaceCategoryId | "all")}
          >
            <option value="all">Barcha kategoriyalar</option>
            <option value="library">{t.categories.library}</option>
            <option value="education_center">{t.categories.education_center}</option>
            <option value="university">{t.categories.university}</option>
            <option value="bookstore">{t.categories.bookstore}</option>
            <option value="coworking">{t.categories.coworking}</option>
            <option value="study_cafe">{t.categories.study_cafe}</option>
            <option value="other">{t.categories.other}</option>
          </Select>
          <Select
            aria-label="Tuman"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="all">Barcha 12 tuman</option>
            {TASHKENT_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filtrlar:
          </span>
          {(
            [
              { label: t.quickFilters.openNow, val: onlyOpenNow, set: setOnlyOpenNow },
              { label: t.quickFilters.hasSeats, val: onlyHasSeats, set: setOnlyHasSeats },
              { label: t.quickFilters.free, val: onlyFree, set: setOnlyFree },
              { label: t.quickFilters.wifi, val: onlyWifi, set: setOnlyWifi },
              { label: t.quickFilters.studyPass, val: onlyStudyPass, set: setOnlyStudyPass },
            ] as const
          ).map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => f.set(!f.val)}
              aria-pressed={f.val}
              className={
                f.val
                  ? "min-h-10 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground cursor-pointer"
                  : "min-h-10 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="Natija topilmadi"
          description="Qidiruv so‘zingiz yoki filtrlaringizni o‘zgartirib ko‘ring."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setDistrict("all");
                setOnlyFree(false);
                setOnlyOpenNow(false);
                setOnlyHasSeats(false);
                setOnlyWifi(false);
                setOnlyStudyPass(false);
              }}
            >
              Barcha filtrlarni tozalash
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isFavorited={favoriteIds.includes(place.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
