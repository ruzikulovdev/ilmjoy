"use client";

import React from "react";
import Link from "next/link";
import { Heart, MapPin, Plug, ShieldCheck, Ticket, Wifi } from "lucide-react";
import { CategoryIcon } from "@/components/brand/category-icon";
import { OccupancyBadge } from "@/components/places/occupancy-badge";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/primitives";
import { cn, formatCurrencyUzs } from "@/lib/utils";
import type { PlaceWithDistance } from "@/lib/store/platform-store";

interface PlaceCardProps {
  place: PlaceWithDistance;
  isFavorited?: boolean;
  onToggleFavorite?: (placeId: string) => void;
}

export function PlaceCard({ place, isFavorited = false, onToggleFavorite }: PlaceCardProps) {
  const { t, triggerHaptic } = useApp();

  return (
    <article className="surface-card group flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 transition-all duration-150 hover:border-primary/35">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
              <CategoryIcon category={place.category} className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-primary">
                  {t.categories[place.category]}
                </span>
                {place.isDemo && (
                  <Badge variant="outline" className="px-1.5 py-0.5 text-[10px]">
                    DEMO
                  </Badge>
                )}
                {place.partnerStatus === "active_partner" && (
                  <Badge variant="success" className="px-1.5 py-0.5 text-[10px]">
                    <ShieldCheck className="h-3 w-3" /> Hamkor
                  </Badge>
                )}
              </div>
              <Link
                href={`/places/${place.slug}`}
                className="mt-1 block text-base font-bold leading-snug text-foreground group-hover:text-primary line-clamp-2"
              >
                {place.name}
              </Link>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {place.district} • {place.address}
                </span>
              </p>
            </div>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                onToggleFavorite(place.id);
              }}
              aria-label={
                isFavorited ? t.actions.removeFavorite : t.actions.addToFavorites
              }
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:text-error cursor-pointer"
            >
              <Heart
                className={cn("h-4 w-4", isFavorited && "fill-red-500 text-red-500")}
              />
            </button>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <OccupancyBadge
            status={place.effectiveOccupancy}
            source={place.occupancySource}
            freshnessLabel={place.freshnessLabel}
          />
          {place.capacityVerified && place.availableSeats !== null ? (
            <span className="text-xs font-semibold text-foreground">
              {place.availableSeats} bo‘sh o‘rin
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">O‘rinlar: noma’lum</span>
          )}
        </div>

        <p className="mt-2.5 text-sm text-muted-foreground line-clamp-2">
          {place.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <Badge variant={place.isOpenNow ? "success" : "neutral"}>
            {place.isOpenNow ? "Hozir ochiq" : "Hozir yopiq"}
          </Badge>
          <Badge variant={place.freeOrPaid === "free" ? "default" : "outline"}>
            {place.freeOrPaid === "free"
              ? "Bepul"
              : place.freeOrPaid === "hybrid"
                ? "Bepul / Pullik"
                : place.price
                  ? formatCurrencyUzs(place.price)
                  : "Pullik"}
          </Badge>
          {place.wifiAvailability && (
            <Badge variant="outline">
              <Wifi className="h-3 w-3" /> Wi-Fi
            </Badge>
          )}
          {place.powerOutlets && (
            <Badge variant="outline">
              <Plug className="h-3 w-3" /> Rozetka
            </Badge>
          )}
          {place.qrPassSupported && (
            <Badge variant="accent">
              <Ticket className="h-3 w-3" /> Study Pass
            </Badge>
          )}
          {place.distanceKm !== null && (
            <Badge variant="outline">{place.distanceKm} km</Badge>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 pt-3 border-t border-border">
        <Link
          href={`/places/${place.slug}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-95"
        >
          {place.bookingSupported && place.partnerStatus !== "none"
            ? t.actions.bookSeat
            : "Batafsil ko‘rish"}
        </Link>
      </div>
    </article>
  );
}
