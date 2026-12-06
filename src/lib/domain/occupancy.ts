import { BRAND_CONFIG } from "@/config/brand";
import { getTashkentNowParts } from "@/lib/utils";
import type {
  OccupancyFreshness,
  OccupancyStatus,
  OpeningHoursSlot,
  Place,
  SystemSettings,
} from "@/types/domain";

export interface FreshnessEvaluation {
  freshness: OccupancyFreshness;
  ageMinutes: number | null;
  isReliableRealtime: boolean;
  labelUz: string;
}

export function evaluateOccupancyFreshness(
  lastOccupancyUpdate: string | null | undefined,
  settings?: Pick<SystemSettings, "freshnessMinutes" | "agingMinutes">,
  nowMs: number = Date.now()
): FreshnessEvaluation {
  if (!lastOccupancyUpdate) {
    return {
      freshness: "unknown",
      ageMinutes: null,
      isReliableRealtime: false,
      labelUz: "Yangilanish vaqti noma’lum",
    };
  }

  const parsedMs = Date.parse(lastOccupancyUpdate);
  if (Number.isNaN(parsedMs)) {
    return {
      freshness: "unknown",
      ageMinutes: null,
      isReliableRealtime: false,
      labelUz: "Noto‘g‘ri vaqt belgisi",
    };
  }

  const freshLimit = settings?.freshnessMinutes ?? BRAND_CONFIG.occupancyFreshnessDefaults.freshMinutes;
  const agingLimit = settings?.agingMinutes ?? BRAND_CONFIG.occupancyFreshnessDefaults.agingMinutes;
  const ageMinutes = Math.max(0, Math.floor((nowMs - parsedMs) / 60_000));

  if (ageMinutes <= freshLimit) {
    return {
      freshness: "fresh",
      ageMinutes,
      isReliableRealtime: true,
      labelUz: `Yangi (${ageMinutes} daq oldin)`,
    };
  }

  if (ageMinutes <= agingLimit) {
    return {
      freshness: "aging",
      ageMinutes,
      isReliableRealtime: true,
      labelUz: `Eskirayotgan (${ageMinutes} daq oldin)`,
    };
  }

  return {
    freshness: "stale",
    ageMinutes,
    isReliableRealtime: false,
    labelUz: "Qayta tasdiqlash talab qilinadi",
  };
}

export function getDisplayOccupancyStatus(
  place: Pick<Place, "occupancyStatus" | "lastOccupancyUpdate">,
  settings?: Pick<SystemSettings, "freshnessMinutes" | "agingMinutes">,
  nowMs: number = Date.now()
): {
  effectiveStatus: OccupancyStatus;
  rawStatus: OccupancyStatus;
  freshness: FreshnessEvaluation;
} {
  const freshness = evaluateOccupancyFreshness(place.lastOccupancyUpdate, settings, nowMs);
  if (place.occupancyStatus === "unknown" || freshness.freshness === "stale" || freshness.freshness === "unknown") {
    return {
      effectiveStatus: "unknown",
      rawStatus: place.occupancyStatus,
      freshness,
    };
  }
  return {
    effectiveStatus: place.occupancyStatus,
    rawStatus: place.occupancyStatus,
    freshness,
  };
}

export function getReliableAvailableSeats(
  place: Pick<Place, "availableSeats" | "capacityVerified" | "occupancyStatus" | "lastOccupancyUpdate">,
  settings?: Pick<SystemSettings, "freshnessMinutes" | "agingMinutes">,
  nowMs: number = Date.now()
): number | null {
  if (!place.capacityVerified || place.availableSeats === null || place.availableSeats === undefined) {
    return null;
  }
  const freshness = evaluateOccupancyFreshness(place.lastOccupancyUpdate, settings, nowMs);
  if (!freshness.isReliableRealtime) {
    return null;
  }
  return Math.max(0, place.availableSeats);
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function isPlaceOpenNow(openingHours: OpeningHoursSlot[], now: Date = new Date()): boolean {
  if (!openingHours || openingHours.length === 0) return false;
  const { dayKey, minutesSinceMidnight } = getTashkentNowParts(now);
  const slot = openingHours.find((item) => item.day === dayKey);
  if (!slot || slot.closed) return false;

  const openMin = parseTimeToMinutes(slot.open);
  const closeMin = parseTimeToMinutes(slot.close);
  if (openMin < 0 || closeMin < 0) return false;

  if (closeMin >= openMin) {
    return minutesSinceMidnight >= openMin && minutesSinceMidnight < closeMin;
  }
  // Overnight schedule (e.g. 09:00 - 02:00)
  return minutesSinceMidnight >= openMin || minutesSinceMidnight < closeMin;
}

/**
 * Future IoT / Turnstile / FaceID / ID-Card Occupancy Sensor Adapter Contract.
 * Not implemented in MVP (zero hardware costs); reserved for Phase 2+ integrations.
 */
export interface OccupancySensorReading {
  placeId: string;
  sensorType: "turnstile" | "face_id" | "id_card" | "iot_counter";
  occupiedCount: number;
  totalCapacity: number;
  capturedAtIso: string;
}

export interface OccupancySensorAdapter {
  readonly adapterName: string;
  readOccupancy(placeId: string): Promise<OccupancySensorReading | null>;
  healthCheck(): Promise<{ healthy: boolean; message: string }>;
}
