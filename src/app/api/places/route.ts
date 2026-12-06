import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api/error-response";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { adminCreateOrVerifyPlace, listPlaces } from "@/lib/store/platform-store";
import type { PlaceCategoryId } from "@/types/domain";

const CreatePlaceSchema = z.object({
  name: z.string().trim().min(2),
  district: z.string().trim().min(2),
  category: z.enum([
    "library",
    "university",
    "bookstore",
    "education_center",
    "coworking",
    "study_cafe",
    "other",
  ]),
  address: z.string().trim().min(4),
  latitude: z.coerce.number().min(40).max(43),
  longitude: z.coerce.number().min(68).max(71),
  description: z.string().trim().min(3),
  freeOrPaid: z.enum(["free", "paid", "hybrid", "unknown"]).default("free"),
  wifiAvailability: z.boolean().optional(),
  targetScope: z.enum(["demo", "actual"]).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") ?? "all") as PlaceCategoryId | "all";
    const district = searchParams.get("district") ?? "all";
    const query = searchParams.get("q") ?? "";
    const onlyOpenNow = searchParams.get("openNow") === "true";
    const onlyAvailableSeats = searchParams.get("hasSeats") === "true";
    const onlyFree = searchParams.get("free") === "true";
    const onlyWifi = searchParams.get("wifi") === "true";
    const onlyStudyPass = searchParams.get("studyPass") === "true";
    const includeDrafts = searchParams.get("includeDrafts") === "true";
    const format = searchParams.get("format");

    const latRaw = searchParams.get("lat");
    const lngRaw = searchParams.get("lng");
    const nearLat = latRaw ? Number(latRaw) : undefined;
    const nearLng = lngRaw ? Number(lngRaw) : undefined;

    const places = await listPlaces({
      category,
      district,
      query,
      onlyOpenNow,
      onlyAvailableSeats,
      onlyFree,
      onlyWifi,
      onlyStudyPass,
      includeDrafts,
      nearLat: nearLat !== undefined && !Number.isNaN(nearLat) ? nearLat : undefined,
      nearLng: nearLng !== undefined && !Number.isNaN(nearLng) ? nearLng : undefined,
    });

    if (format === "geojson") {
      return NextResponse.json({
        type: "FeatureCollection",
        features: places
          .filter((p) => p.latitude !== null && p.longitude !== null)
          .map((p) => ({
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [p.longitude!, p.latitude!],
            },
            properties: {
              id: p.id,
              slug: p.slug,
              name: p.name,
              category: p.category,
              district: p.district,
              address: p.address,
              occupancyStatus: p.effectiveOccupancy,
              freeOrPaid: p.freeOrPaid,
              qrPassSupported: p.qrPassSupported,
              bookingSupported: p.bookingSupported,
              isDemo: p.isDemo,
            },
          })),
      });
    }

    return NextResponse.json({ places, total: places.length });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentSessionActor();
    const body = await req.json();
    const parsed = CreatePlaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const created = await adminCreateOrVerifyPlace(actor, {
      action: "create",
      newPlace: parsed.data,
    });
    return NextResponse.json({ place: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
