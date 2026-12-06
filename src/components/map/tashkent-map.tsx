"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Compass, ExternalLink, List, LocateFixed, Map as MapIcon, Search, X } from "lucide-react";
import { BRAND_CONFIG, TASHKENT_DISTRICTS } from "@/config/brand";
import { OccupancyBadge } from "@/components/places/occupancy-badge";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Select } from "@/components/ui/primitives";
import { haversineKm } from "@/lib/utils";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { OccupancyStatus, PlaceCategoryId } from "@/types/domain";

interface TashkentMapProps {
  places: PlaceWithDistance[];
  initialCategory?: PlaceCategoryId | "all";
  initialDistrict?: string;
}

const BUILD_OSM_FALLBACK_STYLE = (theme: "light" | "dark"): maplibregl.StyleSpecification => ({
  version: 8,
  sources: {
    "osm-raster": {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-bg",
      type: "background",
      paint: {
        "background-color": theme === "dark" ? "#0b110f" : "#eef2ef",
      },
    },
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm-raster",
      paint: {
        "raster-opacity": theme === "dark" ? 0.65 : 0.95,
      },
    },
  ],
});

const OCCUPANCY_COLOR_MAP: Record<OccupancyStatus, string> = {
  empty: "#15803D",
  moderate: "#D97706",
  full: "#DC2626",
  unknown: "#64706A",
};

export function TashkentMap({
  places,
  initialCategory = "all",
  initialDistrict = "all",
}: TashkentMapProps) {
  const { theme, t, pushToast } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<PlaceCategoryId | "all">(initialCategory);
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrict);
  const [selectedPlace, setSelectedPlace] = useState<PlaceWithDistance | null>(null);
  const [boundsBox, setBoundsBox] = useState<[number, number, number, number] | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [viewMode, setViewMode] = useState<"split" | "map" | "list">("split");

  const filteredPlaces = useMemo(() => {
    const list = places
      .filter((p) => {
        if (p.latitude === null || p.longitude === null) return false;
        if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
        if (districtFilter !== "all" && p.district !== districtFilter) return false;
        if (boundsBox) {
          const [minLng, minLat, maxLng, maxLat] = boundsBox;
          if (
            p.longitude < minLng ||
            p.longitude > maxLng ||
            p.latitude < minLat ||
            p.latitude > maxLat
          ) {
            return false;
          }
        }
        return true;
      })
      .map((p) => ({
        ...p,
        distanceKm:
          userCoords && p.latitude !== null && p.longitude !== null
            ? Number(haversineKm(userCoords.lat, userCoords.lng, p.latitude, p.longitude).toFixed(2))
            : p.distanceKm,
      }));

    if (userCoords) {
      list.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }
    return list;
  }, [boundsBox, categoryFilter, districtFilter, places, userCoords]);

  const geojsonData = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: filteredPlaces.map((p) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [p.longitude!, p.latitude!],
        },
        properties: {
          id: p.id,
          name: p.name,
          slug: p.slug,
          category: p.category,
          occupancy: p.effectiveOccupancy,
          color: OCCUPANCY_COLOR_MAP[p.effectiveOccupancy],
        },
      })),
    };
  }, [filteredPlaces]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const styleUrl =
      theme === "dark"
        ? process.env.NEXT_PUBLIC_MAP_STYLE_DARK || "https://tiles.openfreemap.org/styles/dark"
        : process.env.NEXT_PUBLIC_MAP_STYLE_LIGHT || "https://tiles.openfreemap.org/styles/positron";

    let map: maplibregl.Map;
    let fallbackApplied = false;
    try {
      maplibregl.setWorkerUrl("/maplibre-gl-worker.js");
      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: styleUrl,
        center: [
          BRAND_CONFIG.defaultCityCoordinates.lng,
          BRAND_CONFIG.defaultCityCoordinates.lat,
        ],
        zoom: 11.4,
        canvasContextAttributes: { preserveDrawingBuffer: true },
      });
    } catch {
      queueMicrotask(() => setMapFailed(true));
      return;
    }

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    let listenersAttached = false;
    const addPlacesLayers = () => {
      if (map.getSource("places-source")) return;

      map.addSource("places-source", {
        type: "geojson",
        data: geojsonData,
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 48,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "places-source",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#164E3B",
          "circle-radius": ["step", ["get", "point_count"], 18, 8, 24, 20, 30],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#FFFFFF",
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "places-source",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 13,
        },
        paint: {
          "text-color": "#FFFFFF",
        },
      });

      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "places-source",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": 9,
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#FFFFFF",
        },
      });

      if (!listenersAttached) {
        listenersAttached = true;
        map.on("click", "clusters", async (e: maplibregl.MapLayerMouseEvent) => {
          const features = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
          const clusterId = features[0]?.properties?.cluster_id;
          const src = map.getSource("places-source") as maplibregl.GeoJSONSource | undefined;
          if (!src || clusterId === undefined) return;
          const zoom = await src.getClusterExpansionZoom(clusterId);
          const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
          map.easeTo({ center: coords, zoom });
        });

        map.on("click", "unclustered-point", (e: maplibregl.MapLayerMouseEvent) => {
          const id = e.features?.[0]?.properties?.id;
          const matched = places.find((p) => p.id === id);
          if (matched) setSelectedPlace(matched);
        });

        map.on("mouseenter", "clusters", () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "clusters", () => {
          map.getCanvas().style.cursor = "";
        });
        map.on("mouseenter", "unclustered-point", () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "unclustered-point", () => {
          map.getCanvas().style.cursor = "";
        });
      }
    };

    map.on("error", () => {
      if (!fallbackApplied && !map.isStyleLoaded()) {
        fallbackApplied = true;
        map.setStyle(BUILD_OSM_FALLBACK_STYLE(theme));
      }
    });

    map.on("style.load", () => {
      addPlacesLayers();
    });

    map.on("load", () => {
      addPlacesLayers();
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("places-source") as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(geojsonData);
    }
  }, [geojsonData]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || viewMode === "list") return;
    requestAnimationFrame(() => map.resize());
  }, [viewMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || districtFilter === "all") return;
    const districtMatch = places.find(
      (p) => p.district === districtFilter && p.latitude !== null && p.longitude !== null
    );
    if (districtMatch) {
      map.easeTo({
        center: [districtMatch.longitude!, districtMatch.latitude!],
        zoom: 12.6,
      });
    }
  }, [districtFilter, places]);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      pushToast({ title: "Brauzeringiz geolokatsiyani qo‘llab-quvvatlamaydi", variant: "error" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(next);
        mapRef.current?.easeTo({ center: [next.lng, next.lat], zoom: 13 });
        pushToast({ title: "Joylashuvingiz aniqlandi", variant: "success" });
      },
      () => {
        pushToast({
          title: "Joylashuvga ruxsat berilmadi",
          description: "Toshkent markazi bo‘yicha ko‘rsatilmoqda.",
        });
      },
      { timeout: 6000 }
    );
  };

  const handleSearchThisArea = () => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    setBoundsBox([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
    pushToast({ title: "Shu hududdagi maskanlar filtrlandi" });
  };

  return (
    <div className="space-y-4">
      {/* Map Filter Bar */}
      <div className="surface-card flex flex-wrap items-center gap-2.5 rounded-2xl p-3">
        <Select
          aria-label="Kategoriya filtri"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as PlaceCategoryId | "all")}
          className="w-full sm:w-48"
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
          aria-label="Tuman filtri"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="w-full sm:w-44"
        >
          <option value="all">Barcha 12 tuman</option>
          {TASHKENT_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>

        <Button type="button" variant="outline" size="sm" onClick={handleSearchThisArea}>
          <Search className="h-4 w-4" /> Shu hududni qidirish
        </Button>

        {boundsBox && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setBoundsBox(null)}>
            <X className="h-4 w-4" /> Hudud filtrini tozalash
          </Button>
        )}

        <div className="flex items-center gap-1.5 ml-auto flex-wrap">
          <div className="inline-flex rounded-xl border border-border bg-background p-0.5">
            {(
              [
                { id: "split", label: "Yonma-yon" },
                { id: "map", label: "Xarita", icon: MapIcon },
                { id: "list", label: "Ro‘yxat", icon: List },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={
                  viewMode === mode.id
                    ? "inline-flex min-h-9 items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground cursor-pointer"
                    : "inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                }
              >
                {"icon" in mode && <mode.icon className="h-3.5 w-3.5" />}
                <span>{mode.label}</span>
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRequestLocation}
          >
            <LocateFixed className="h-4 w-4" /> Mening joylashuvim
          </Button>
        </div>
      </div>

      {/* Interactive Map + List Layout */}
      <div
        className={
          viewMode === "split"
            ? "grid gap-4 lg:grid-cols-[1fr_380px]"
            : "grid gap-4 grid-cols-1"
        }
      >
        <div
          className={
            viewMode === "list"
              ? "hidden"
              : "relative h-[430px] sm:h-[540px] w-full overflow-hidden rounded-2xl border border-border bg-muted"
          }
        >
          {!mapFailed ? (
            <div ref={mapContainerRef} className="h-full w-full" aria-label="Toshkent o‘quv maskanlari xaritasi" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <Compass className="h-10 w-10 text-primary mb-2" />
              <p className="text-sm font-semibold">Xarita ko‘rinishi (OpenStreetMap)</p>
              <p className="text-xs text-muted-foreground mt-1">
                O‘ngdagi yoki pastdagi ro‘yxatdan istalgan maskanni tanlang.
              </p>
            </div>
          )}

          {/* Map Legend & Attribution */}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-card/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold shadow-sm border border-border">
              {filteredPlaces.length} ta obyekt
            </span>
            {userCoords && (
              <span className="rounded-full bg-primary/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                Geolokatsiya faol
              </span>
            )}
          </div>

          <div className="absolute bottom-2 left-2 rounded-lg bg-card/85 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur">
            OpenFreeMap © OpenMapTiles • Data from OpenStreetMap
          </div>

          {/* Mobile / Overlay Selected Place Bottom Sheet */}
          {selectedPlace && (
            <div className="absolute inset-x-3 bottom-7 z-20 surface-card rounded-2xl p-4 shadow-xl border border-primary/25">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      {selectedPlace.isDemo ? "DEMO" : "TASDIQLANGAN"}
                    </Badge>
                    <span className="text-xs font-medium text-primary">
                      {selectedPlace.district}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-foreground truncate">
                    {selectedPlace.name}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">{selectedPlace.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlace(null)}
                  aria-label="Yopish"
                  className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg hover:bg-muted cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2.5">
                <OccupancyBadge
                  status={selectedPlace.effectiveOccupancy}
                  freshnessLabel={selectedPlace.freshnessLabel}
                />
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  href={`/places/${selectedPlace.slug}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground"
                >
                  Batafsil va Bron
                </Link>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selectedPlace.latitude}&mlon=${selectedPlace.longitude}#map=16/${selectedPlace.latitude}/${selectedPlace.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground"
                >
                  Yo‘nalish <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Synchronized Side List View */}
        {viewMode !== "map" && (
        <div className="surface-card flex h-[430px] sm:h-[540px] flex-col rounded-2xl p-3">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-border">
            <h2 className="text-sm font-bold text-foreground">
              Ro‘yxat ({filteredPlaces.length})
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#15803D]" /> Bo‘sh
              <span className="h-2 w-2 rounded-full bg-[#D97706]" /> O‘rtacha
              <span className="h-2 w-2 rounded-full bg-[#DC2626]" /> To‘la
            </div>
          </div>
          <div className="mt-2 flex-1 space-y-2 overflow-y-auto pr-1">
            {filteredPlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  setSelectedPlace(place);
                  if (place.latitude && place.longitude) {
                    mapRef.current?.easeTo({
                      center: [place.longitude, place.latitude],
                      zoom: 14,
                    });
                  }
                }}
                className="w-full rounded-xl border border-border bg-background/60 p-3 text-left hover:border-primary/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground truncate">{place.name}</p>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {place.district}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground truncate">{place.address}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <OccupancyBadge status={place.effectiveOccupancy} />
                  {place.distanceKm !== null && (
                    <span className="text-[11px] font-semibold text-primary">
                      {place.distanceKm} km
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
