import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "fs";
import path from "path";
import { BRAND_CONFIG, TASHKENT_DISTRICTS } from "@/config/brand";
import {
  buildInitialDemoRuntimeData,
  buildInitialScenarios,
  DEFAULT_SYSTEM_SETTINGS,
  type DemoRuntimeData,
} from "@/lib/demo-seed";
import { checkSpaceAvailability, evaluatePartnerQuotaEligibility } from "@/lib/domain/booking-engine";
import {
  buildPlaceFromImportedRow,
  type ParsedCsvPlaceRow,
  previewPlacesImport,
} from "@/lib/domain/csv-import";
import {
  evaluateOccupancyFreshness,
  getDisplayOccupancyStatus,
  isPlaceOpenNow,
} from "@/lib/domain/occupancy";
import { checkPermission } from "@/lib/domain/permissions";
import { generatePassNonce, signStudyPassToken, verifyStudyPassToken } from "@/lib/domain/qr-token";
import { checkSlidingRateLimit } from "@/lib/domain/rate-limit";
import { getTashkentNowParts, haversineKm, slugify } from "@/lib/utils";
import type {
  AuditLogEntry,
  BookAvailabilityRequest,
  BookableSpace,
  Booking,
  BookstoreBookItem,
  BusinessModelScenario,
  CheckInRecord,
  CourseItem,
  ImportBatchRecord,
  LeadRecord,
  LeadStatus,
  OccupancyStatus,
  OccupancyUpdateRecord,
  PartnerApplication,
  PartnerOffer,
  PartnerQuota,
  PartnerStatus,
  Place,
  PlaceCategoryId,
  ReviewItem,
  SessionActor,
  StudyPass,
  SystemSettings,
  VerificationStatus,
  WaitlistEntry,
} from "@/types/domain";

export interface PlatformStoreState {
  version: number;
  settings: SystemSettings;
  scenarios: BusinessModelScenario[];
  demo: DemoRuntimeData & {
    occupancyUpdates: OccupancyUpdateRecord[];
    checkIns: CheckInRecord[];
    bookRequests: BookAvailabilityRequest[];
  };
  actual: {
    places: Place[];
    waitlist: WaitlistEntry[];
    partnerApplications: PartnerApplication[];
    importBatches: ImportBatchRecord[];
    auditLogs: AuditLogEntry[];
  };
}

const STORE_DIR = path.join(process.cwd(), ".ilmjoy-demo");
const STORE_FILE = path.join(STORE_DIR, "state.json");

const globalStore = globalThis as unknown as {
  __ilmjoyStateLock?: Promise<void>;
  __ilmjoyMemoryState?: PlatformStoreState;
  __ilmjoyMemoryMtimeMs?: number;
};

function createInitialStoreState(): PlatformStoreState {
  const demoBase = buildInitialDemoRuntimeData();
  return {
    version: 1,
    settings: { ...DEFAULT_SYSTEM_SETTINGS },
    scenarios: buildInitialScenarios(),
    demo: {
      ...demoBase,
      occupancyUpdates: [],
      checkIns: [],
      bookRequests: [],
    },
    actual: {
      places: [],
      waitlist: [],
      partnerApplications: [],
      importBatches: [],
      auditLogs: [],
    },
  };
}

function readStateFromDisk(forMutation = false): PlatformStoreState {
  if (process.env.VITEST === "true" && globalStore.__ilmjoyMemoryState) {
    return globalStore.__ilmjoyMemoryState;
  }

  try {
    if (existsSync(STORE_FILE)) {
      const mtimeMs = statSync(STORE_FILE).mtimeMs;
      if (globalStore.__ilmjoyMemoryState && globalStore.__ilmjoyMemoryMtimeMs === mtimeMs) {
        return forMutation
          ? structuredClone(globalStore.__ilmjoyMemoryState)
          : globalStore.__ilmjoyMemoryState;
      }
      const raw = readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as PlatformStoreState;
      if (parsed && parsed.version === 1 && parsed.demo && parsed.actual) {
        globalStore.__ilmjoyMemoryState = parsed;
        globalStore.__ilmjoyMemoryMtimeMs = mtimeMs;
        return forMutation ? structuredClone(parsed) : parsed;
      }
    }
  } catch {
    // Fall back to fresh initial state if file unreadable/corrupt
  }

  const initial = createInitialStoreState();
  writeStateToDisk(initial);
  return forMutation ? structuredClone(initial) : initial;
}

function writeStateToDisk(state: PlatformStoreState): void {
  if (process.env.VITEST === "true") {
    globalStore.__ilmjoyMemoryState = state;
    return;
  }

  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true });
  }
  const tmpFile = path.join(STORE_DIR, `state-${process.pid}-${Date.now()}.tmp`);
  writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
  renameSync(tmpFile, STORE_FILE);
  globalStore.__ilmjoyMemoryState = state;
  globalStore.__ilmjoyMemoryMtimeMs = statSync(STORE_FILE).mtimeMs;
}

async function withStateLock<T>(fn: (state: PlatformStoreState) => Promise<T> | T, mutate = true): Promise<T> {
  if (!mutate) {
    const state = readStateFromDisk(false);
    return fn(state);
  }

  const prev = globalStore.__ilmjoyStateLock ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  globalStore.__ilmjoyStateLock = prev.then(() => next);

  await prev;
  try {
    const state = readStateFromDisk(true);
    const result = await fn(state);
    writeStateToDisk(state);
    return result;
  } finally {
    release();
  }
}

export async function resetDemoEnvironment(actor?: SessionActor): Promise<{ ok: true }> {
  return withStateLock((state) => {
    const freshDemo = buildInitialDemoRuntimeData();
    state.demo = {
      ...freshDemo,
      occupancyUpdates: [],
      checkIns: [],
      bookRequests: [],
    };
    state.demo.auditLogs.unshift({
      id: `demo-audit-${Date.now()}`,
      actorUserId: actor?.userId ?? "system",
      actorRole: actor?.role ?? "super_admin",
      action: "RESET_DEMO_STATE",
      entityType: "system",
      entityId: "demo",
      summary: "Demo ma’lumotlari bir tugma orqali boshlang‘ich holatga qaytarildi.",
      isDemo: true,
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  });
}

export async function resetAllStoreForTests(): Promise<void> {
  globalStore.__ilmjoyMemoryState = createInitialStoreState();
}

export interface PlaceFilterParams {
  includeDemo?: boolean;
  includeDrafts?: boolean;
  category?: PlaceCategoryId | "all";
  district?: string;
  query?: string;
  onlyOpenNow?: boolean;
  onlyAvailableSeats?: boolean;
  onlyFree?: boolean;
  onlyWifi?: boolean;
  onlyStudyPass?: boolean;
  nearLat?: number;
  nearLng?: number;
}

export interface PlaceWithDistance extends Place {
  distanceKm: number | null;
  effectiveOccupancy: OccupancyStatus;
  freshnessLabel: string;
  isOpenNow: boolean;
}

export async function listPlaces(filters: PlaceFilterParams = {}): Promise<PlaceWithDistance[]> {
  return withStateLock((state) => {
    const includeDemo = filters.includeDemo ?? true;
    const allPlaces = [
      ...state.actual.places,
      ...(includeDemo ? state.demo.places : []),
    ];

    const now = new Date();
    const q = filters.query?.trim().toLowerCase() ?? "";

    const enriched: PlaceWithDistance[] = allPlaces
      .filter((p) => {
        if (!filters.includeDrafts && (p.verificationStatus === "draft" || p.verificationStatus === "suspended" || p.verificationStatus === "archived")) {
          return false;
        }
        if (filters.category && filters.category !== "all" && p.category !== filters.category) {
          return false;
        }
        if (filters.district && filters.district !== "all" && p.district !== filters.district) {
          return false;
        }
        if (filters.onlyFree && p.freeOrPaid !== "free") {
          return false;
        }
        if (filters.onlyWifi && p.wifiAvailability !== true) {
          return false;
        }
        if (filters.onlyStudyPass && !p.qrPassSupported) {
          return false;
        }
        if (q) {
          const placeCourses = state.demo.courses
            .filter((c) => c.placeId === p.id)
            .map((c) => `${c.title} ${c.direction}`)
            .join(" ");
          const placeBooks = state.demo.books
            .filter((b) => b.placeId === p.id)
            .map((b) => `${b.title} ${b.author}`)
            .join(" ");
          const placeServices = p.services.map((s) => `${s.name} ${s.category}`).join(" ");

          const haystack = [
            p.name,
            p.branchName ?? "",
            p.category,
            p.secondaryCategories.join(" "),
            p.district,
            p.address,
            p.description,
            placeCourses,
            placeBooks,
            placeServices,
          ]
            .join(" ")
            .toLowerCase();

          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .map((p) => {
        const display = getDisplayOccupancyStatus(p, state.settings, now.getTime());
        const openNow = isPlaceOpenNow(p.openingHours, now);
        const distanceKm =
          filters.nearLat !== undefined &&
          filters.nearLng !== undefined &&
          p.latitude !== null &&
          p.longitude !== null
            ? Number(haversineKm(filters.nearLat, filters.nearLng, p.latitude, p.longitude).toFixed(2))
            : null;
        return {
          ...p,
          distanceKm,
          effectiveOccupancy: display.effectiveStatus,
          freshnessLabel: display.freshness.labelUz,
          isOpenNow: openNow,
        };
      })
      .filter((p) => {
        if (filters.onlyOpenNow && !p.isOpenNow) return false;
        if (filters.onlyAvailableSeats && p.effectiveOccupancy !== "empty" && p.effectiveOccupancy !== "moderate") {
          return false;
        }
        return true;
      });

    if (filters.nearLat !== undefined && filters.nearLng !== undefined) {
      enriched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }
    return enriched;
  }, false);
}

export interface PlaceFullDetail {
  place: PlaceWithDistance;
  spaces: BookableSpace[];
  quotas: PartnerQuota[];
  offers: PartnerOffer[];
  courses: CourseItem[];
  books: BookstoreBookItem[];
  reviews: ReviewItem[];
  settings: SystemSettings;
}

export async function getPlaceDetailBySlug(slug: string): Promise<PlaceFullDetail | null> {
  return withStateLock((state) => {
    const place =
      state.actual.places.find((p) => p.slug === slug) ??
      state.demo.places.find((p) => p.slug === slug);
    if (!place) return null;

    const now = new Date();
    const display = getDisplayOccupancyStatus(place, state.settings, now.getTime());
    const enrichedPlace: PlaceWithDistance = {
      ...place,
      distanceKm: null,
      effectiveOccupancy: display.effectiveStatus,
      freshnessLabel: display.freshness.labelUz,
      isOpenNow: isPlaceOpenNow(place.openingHours, now),
    };

    return {
      place: enrichedPlace,
      spaces: state.demo.bookableSpaces.filter((s) => s.placeId === place.id),
      quotas: state.demo.quotas.filter((q) => q.placeId === place.id && q.active),
      offers: state.demo.offers.filter((o) => o.placeId === place.id && o.active),
      courses: state.demo.courses.filter((c) => c.placeId === place.id),
      books: state.demo.books.filter((b) => b.placeId === place.id),
      reviews: state.demo.reviews.filter((r) => r.placeId === place.id),
      settings: state.settings,
    };
  }, false);
}

export async function updatePartnerOccupancy(
  actor: SessionActor,
  input: {
    placeId: string;
    status: OccupancyStatus;
    availableSeats?: number | null;
    note?: string;
  }
): Promise<{ place: Place; update: OccupancyUpdateRecord }> {
  return withStateLock((state) => {
    const place =
      state.actual.places.find((p) => p.id === input.placeId) ??
      state.demo.places.find((p) => p.id === input.placeId);

    if (!place) {
      throw new Error("PLACE_NOT_FOUND");
    }

    const perm = checkPermission(actor, "update_partner_occupancy", {
      targetOrganizationId: place.organizationId,
      targetIsDemo: place.isDemo,
    });
    if (!perm.allowed) {
      throw new Error(`FORBIDDEN:${perm.reason}`);
    }

    const nowIso = new Date().toISOString();
    place.occupancyStatus = input.status;
    place.occupancySource = "partner";
    place.lastOccupancyUpdate = nowIso;
    place.updatedAt = nowIso;

    if (input.availableSeats !== undefined) {
      if (input.availableSeats === null) {
        place.availableSeats = null;
      } else if (place.capacityVerified) {
        place.availableSeats = Math.max(0, input.availableSeats);
      }
    } else if (input.status === "full" && place.capacityVerified) {
      place.availableSeats = 0;
    }

    const update: OccupancyUpdateRecord = {
      id: `occ-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      placeId: place.id,
      status: input.status,
      source: "partner",
      updatedByUserId: actor.userId,
      availableSeatsReported: place.availableSeats,
      note: input.note ?? null,
      createdAt: nowIso,
      isDemo: place.isDemo,
    };

    state.demo.occupancyUpdates.unshift(update);
    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "PARTNER_UPDATE_OCCUPANCY",
      entityType: "place",
      entityId: place.id,
      summary: `${place.name} bandligi hamkor tomonidan '${input.status}' holatiga yangilandi.`,
      isDemo: place.isDemo,
      createdAt: nowIso,
    });

    return { place: { ...place }, update };
  });
}

export async function submitCommunityOccupancyReport(
  actor: SessionActor,
  input: { placeId: string; status: Exclude<OccupancyStatus, "unknown"> }
): Promise<{ place: Place; rateLimited?: boolean }> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "submit_community_occupancy", { targetIsDemo: true });
    if (!perm.allowed) {
      throw new Error(`FORBIDDEN:${perm.reason}`);
    }
    if (!state.settings.allowCommunityReporting) {
      throw new Error("COMMUNITY_REPORTING_DISABLED");
    }

    const place =
      state.demo.places.find((p) => p.id === input.placeId) ??
      state.actual.places.find((p) => p.id === input.placeId);
    if (!place) {
      throw new Error("PLACE_NOT_FOUND");
    }

    const windowMs = state.settings.communityRateLimitMinutes * 60_000;
    const rl = checkSlidingRateLimit(`community:${actor.userId}:${place.id}`, 1, windowMs);
    if (!rl.allowed) {
      throw new Error(`RATE_LIMITED:${rl.retryAfterSeconds}`);
    }

    const nowIso = new Date().toISOString();
    place.communityOccupancyStatus = input.status;
    place.communityOccupancyUpdatedAt = nowIso;
    place.communityReportsCount += 1;

    // Never overwrite fresh partner-verified telemetry; only update main status if partner status is absent/stale
    const partnerFreshness = evaluateOccupancyFreshness(place.lastOccupancyUpdate, state.settings);
    if (place.occupancySource !== "partner" || !partnerFreshness.isReliableRealtime) {
      place.occupancyStatus = input.status;
      place.occupancySource = "community";
      place.lastOccupancyUpdate = nowIso;
    }

    state.demo.occupancyUpdates.unshift({
      id: `occ-comm-${Date.now()}`,
      placeId: place.id,
      status: input.status,
      source: "community",
      updatedByUserId: actor.userId,
      availableSeatsReported: null,
      note: "Foydalanuvchi tomonidan bildirilgan holat",
      createdAt: nowIso,
      isDemo: place.isDemo,
    });

    return { place: { ...place } };
  });
}

export async function createAtomicBookingWithPass(
  actor: SessionActor,
  input: {
    placeId: string;
    spaceId: string;
    date: string;
    startTime: string;
    endTime: string;
    quotaId?: string | null;
    notes?: string;
  }
): Promise<{ booking: Booking; pass: StudyPass }> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "create_booking", { targetIsDemo: true });
    if (!perm.allowed) {
      throw new Error(`FORBIDDEN:${perm.reason}`);
    }

    const place = state.demo.places.find((p) => p.id === input.placeId);
    if (!place) throw new Error("PLACE_NOT_FOUND");
    if (!place.bookingSupported || place.partnerStatus === "none") {
      throw new Error("BOOKING_NOT_SUPPORTED_FOR_NON_PARTNER");
    }

    const space = state.demo.bookableSpaces.find(
      (s) => s.id === input.spaceId && s.placeId === place.id
    );
    if (!space) throw new Error("BOOKABLE_SPACE_NOT_FOUND");

    const availability = checkSpaceAvailability(
      space,
      state.demo.bookings,
      input.date,
      input.startTime,
      input.endTime
    );
    if (!availability.available) {
      throw new Error(`NO_CAPACITY:${availability.reason}`);
    }

    let matchedQuota: PartnerQuota | undefined;
    if (input.quotaId) {
      matchedQuota = state.demo.quotas.find(
        (q) => q.id === input.quotaId && q.placeId === place.id
      );
      if (!matchedQuota) throw new Error("QUOTA_NOT_FOUND");
      const pastUses = state.demo.bookings.filter(
        (b) => b.userId === actor.userId && b.quotaId === matchedQuota!.id && b.status !== "cancelled"
      ).length;
      const isNewUser =
        state.demo.bookings.filter((b) => b.userId === actor.userId && b.status === "completed")
          .length === 0;

      const qCheck = evaluatePartnerQuotaEligibility(matchedQuota, {
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        userPastUsesForQuota: pastUses,
        isNewUser,
      });
      if (!qCheck.eligible) {
        throw new Error(`QUOTA_UNAVAILABLE:${qCheck.reason}`);
      }
      matchedQuota.usedToday += 1;
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const bookingId = `bk-${nowMs}-${Math.random().toString(36).slice(2, 6)}`;
    const passId = `pass-${nowMs}-${Math.random().toString(36).slice(2, 6)}`;
    const passCode = `IJ-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${String(nowMs).slice(-4)}`;
    const nonce = generatePassNonce();

    const expSec = Math.floor(nowMs / 1000) + 12 * 3600;
    const qrToken = signStudyPassToken({
      passId,
      bookingId,
      placeId: place.id,
      orgId: place.organizationId,
      nonce,
      iat: Math.floor(nowMs / 1000),
      exp: expSec,
      demo: place.isDemo,
    });

    const booking: Booking = {
      id: bookingId,
      placeId: place.id,
      placeName: place.name,
      placeSlug: place.slug,
      organizationId: place.organizationId,
      spaceId: space.id,
      spaceName: space.name,
      userId: actor.userId,
      userName: actor.displayName,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      timezone: "Asia/Tashkent",
      status: "confirmed",
      passId,
      quotaId: matchedQuota?.id ?? null,
      isDemo: place.isDemo,
      notes: input.notes ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const rulesSummary =
      place.accessRules.map((r) => r.description).join(" ") ||
      place.membershipRequirement ||
      "Maskan qoidalariga rioya qiling va kirishda QR kodni ko‘rsating.";

    const pass: StudyPass = {
      id: passId,
      passCode,
      bookingId,
      placeId: place.id,
      placeName: place.name,
      organizationId: place.organizationId,
      userId: actor.userId,
      userDisplayName: actor.displayName,
      qrToken,
      nonce,
      status: "active",
      bookingStatus: "confirmed",
      accessRulesSummary: rulesSummary,
      issuedAt: nowIso,
      expiresAt: new Date(expSec * 1000).toISOString(),
      checkedInAt: null,
      checkedOutAt: null,
      isDemo: place.isDemo,
    };

    state.demo.bookings.unshift(booking);
    state.demo.passes.unshift(pass);

    if (place.capacityVerified && place.availableSeats !== null && place.availableSeats > 0) {
      place.availableSeats -= 1;
    }

    state.demo.notifications.unshift({
      id: `notif-${nowMs}`,
      userId: actor.userId,
      title: `Bron tasdiqlandi: ${place.name}`,
      body: `${input.date} (${input.startTime}–${input.endTime}) uchun Study Pass (${passCode}) tayyor.`,
      kind: "pass",
      read: false,
      createdAt: nowIso,
      isDemo: true,
    });

    state.demo.auditLogs.unshift({
      id: `aud-${nowMs}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "CREATE_BOOKING_AND_PASS",
      entityType: "booking",
      entityId: bookingId,
      summary: `${actor.displayName} ${place.name} uchun bron va QR Pass (${passCode}) yaratdi.`,
      isDemo: true,
      createdAt: nowIso,
    });

    return { booking, pass };
  });
}

export async function cancelUserBooking(
  actor: SessionActor,
  bookingId: string
): Promise<{ booking: Booking }> {
  return withStateLock((state) => {
    const booking = state.demo.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error("BOOKING_NOT_FOUND");

    const isOwner = booking.userId === actor.userId;
    const isScopedPartner =
      (actor.role === "partner_staff" || actor.role === "partner_admin") &&
      actor.organizationId === booking.organizationId;
    const isAdmin = actor.role === "super_admin";

    if (!isOwner && !isScopedPartner && !isAdmin) {
      throw new Error("FORBIDDEN:Cannot cancel another user's booking.");
    }
    if (booking.status === "cancelled" || booking.status === "completed") {
      throw new Error("INVALID_BOOKING_TRANSITION");
    }

    const nowIso = new Date().toISOString();
    booking.status = "cancelled";
    booking.updatedAt = nowIso;

    const pass = state.demo.passes.find((p) => p.bookingId === booking.id);
    if (pass) {
      pass.status = "revoked";
      pass.bookingStatus = "cancelled";
    }

    if (booking.quotaId) {
      const quota = state.demo.quotas.find((q) => q.id === booking.quotaId);
      if (quota && quota.usedToday > 0) quota.usedToday -= 1;
    }

    const place = state.demo.places.find((p) => p.id === booking.placeId);
    if (place && place.capacityVerified && place.availableSeats !== null) {
      place.availableSeats += 1;
    }

    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "CANCEL_BOOKING",
      entityType: "booking",
      entityId: booking.id,
      summary: `Bron (${booking.id}) bekor qilindi.`,
      isDemo: booking.isDemo,
      createdAt: nowIso,
    });

    return { booking: { ...booking } };
  });
}

export async function markBookingNoShow(
  actor: SessionActor,
  bookingId: string
): Promise<{ booking: Booking }> {
  return withStateLock((state) => {
    const booking = state.demo.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error("BOOKING_NOT_FOUND");

    const perm = checkPermission(actor, "manage_partner_bookings", {
      targetOrganizationId: booking.organizationId,
      targetIsDemo: booking.isDemo,
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    if (booking.status !== "confirmed" && booking.status !== "pending") {
      throw new Error("INVALID_BOOKING_TRANSITION");
    }

    const nowIso = new Date().toISOString();
    booking.status = "no_show";
    booking.updatedAt = nowIso;

    const pass = state.demo.passes.find((p) => p.bookingId === booking.id);
    if (pass) {
      pass.status = "expired";
      pass.bookingStatus = "no_show";
    }

    if (booking.quotaId) {
      const quota = state.demo.quotas.find((q) => q.id === booking.quotaId);
      if (quota && quota.usedToday > 0) quota.usedToday -= 1;
    }

    const place = state.demo.places.find((p) => p.id === booking.placeId);
    if (place && place.capacityVerified && place.availableSeats !== null) {
      place.availableSeats += 1;
    }

    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "MARK_BOOKING_NO_SHOW",
      entityType: "booking",
      entityId: booking.id,
      summary: `Bron (${booking.id}) kelmadi (no_show) deb belgilandi.`,
      isDemo: booking.isDemo,
      createdAt: nowIso,
    });

    return { booking: { ...booking } };
  });
}

export async function verifyAndCheckInPass(
  actor: SessionActor,
  input: { qrToken: string; partnerPlaceId?: string }
): Promise<{ pass: StudyPass; booking: Booking; checkIn: CheckInRecord }> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "verify_qr_checkin", { targetIsDemo: true });
    if (!perm.allowed) {
      throw new Error(`FORBIDDEN:${perm.reason}`);
    }

    const verified = verifyStudyPassToken(input.qrToken);
    if (!verified.valid || !verified.payload) {
      throw new Error(`QR_INVALID:${verified.reason ?? "invalid"}`);
    }

    const payload = verified.payload;
    const pass = state.demo.passes.find((p) => p.id === payload.passId);
    if (!pass) {
      throw new Error("PASS_NOT_FOUND");
    }

    // Tenant scope verification
    const scopeCheck = checkPermission(actor, "verify_qr_checkin", {
      targetOrganizationId: pass.organizationId,
      targetIsDemo: pass.isDemo,
    });
    if (!scopeCheck.allowed) {
      throw new Error(`FORBIDDEN:${scopeCheck.reason}`);
    }

    if (input.partnerPlaceId && pass.placeId !== input.partnerPlaceId) {
      throw new Error("QR_PLACE_MISMATCH");
    }
    if (pass.nonce !== payload.nonce) {
      throw new Error("QR_NONCE_MISMATCH");
    }
    if (pass.status === "checked_in" || pass.status === "used") {
      throw new Error("QR_ALREADY_USED_OR_ACTIVE");
    }
    if (pass.status === "revoked" || pass.status === "expired") {
      throw new Error(`QR_NOT_ACTIVE:${pass.status}`);
    }

    // Prevent duplicate active check-in for the same user at the same place
    const existingActiveCheckIn = state.demo.checkIns.find(
      (c) => c.userId === pass.userId && c.placeId === pass.placeId && c.checkedOutAt === null
    );
    if (existingActiveCheckIn) {
      throw new Error("DUPLICATE_ACTIVE_CHECKIN");
    }

    const booking = state.demo.bookings.find((b) => b.id === pass.bookingId);
    if (!booking || booking.status === "cancelled") {
      throw new Error("BOOKING_NOT_VALID_FOR_CHECKIN");
    }

    const nowIso = new Date().toISOString();
    pass.status = "checked_in";
    pass.bookingStatus = "checked_in";
    pass.checkedInAt = nowIso;

    booking.status = "checked_in";
    booking.updatedAt = nowIso;

    const checkIn: CheckInRecord = {
      id: `chk-${Date.now()}`,
      passId: pass.id,
      bookingId: booking.id,
      placeId: pass.placeId,
      organizationId: pass.organizationId,
      userId: pass.userId,
      staffUserId: actor.userId,
      checkedInAt: nowIso,
      checkedOutAt: null,
      isDemo: pass.isDemo,
    };
    state.demo.checkIns.unshift(checkIn);

    state.demo.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: pass.userId,
      title: `Check-in tasdiqlandi: ${pass.placeName}`,
      body: `Study Pass (${pass.passCode}) muvaffaqiyatli tekshirildi. Samarali dars tilaymiz!`,
      kind: "pass",
      read: false,
      createdAt: nowIso,
      isDemo: pass.isDemo,
    });

    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "QR_CHECKIN",
      entityType: "pass",
      entityId: pass.id,
      summary: `Pass ${pass.passCode} (${pass.placeName}) Check-in qilindi.`,
      isDemo: pass.isDemo,
      createdAt: nowIso,
    });

    return { pass: { ...pass }, booking: { ...booking }, checkIn };
  });
}

export async function checkOutPassOrBooking(
  actor: SessionActor,
  bookingId: string
): Promise<{ booking: Booking; pass: StudyPass | null }> {
  return withStateLock((state) => {
    const booking = state.demo.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error("BOOKING_NOT_FOUND");

    const perm = checkPermission(actor, "manage_partner_bookings", {
      targetOrganizationId: booking.organizationId,
      targetIsDemo: booking.isDemo,
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    if (booking.status !== "checked_in") {
      throw new Error("BOOKING_NOT_CHECKED_IN");
    }

    const nowIso = new Date().toISOString();
    booking.status = "completed";
    booking.updatedAt = nowIso;

    const pass = state.demo.passes.find((p) => p.bookingId === booking.id) ?? null;
    if (pass) {
      pass.status = "used";
      pass.bookingStatus = "completed";
      pass.checkedOutAt = nowIso;
    }

    const activeChk = state.demo.checkIns.find(
      (c) => c.bookingId === booking.id && c.checkedOutAt === null
    );
    if (activeChk) {
      activeChk.checkedOutAt = nowIso;
    }

    const place = state.demo.places.find((p) => p.id === booking.placeId);
    if (place && place.capacityVerified && place.availableSeats !== null) {
      place.availableSeats += 1;
    }

    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "QR_CHECKOUT",
      entityType: "booking",
      entityId: booking.id,
      summary: `Tashrif (${booking.id}) Check-out orqali yakunlandi.`,
      isDemo: booking.isDemo,
      createdAt: nowIso,
    });

    return { booking: { ...booking }, pass: pass ? { ...pass } : null };
  });
}

export async function submitWaitlistEntry(input: {
  name: string;
  contact: string;
  city: string;
  interest: string;
  consentGranted: boolean;
}): Promise<WaitlistEntry> {
  return withStateLock((state) => {
    if (!input.consentGranted) {
      throw new Error("CONSENT_REQUIRED");
    }
    const rl = checkSlidingRateLimit(`waitlist:${input.contact.toLowerCase()}`, 3, 60_000);
    if (!rl.allowed) throw new Error(`RATE_LIMITED:${rl.retryAfterSeconds}`);

    const normalized = input.contact.trim().toLowerCase().replace(/\s+/g, "");
    const existing = state.actual.waitlist.find((w) => w.contactNormalized === normalized);
    if (existing) {
      throw new Error("DUPLICATE_WAITLIST");
    }

    const entry: WaitlistEntry = {
      id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      contact: input.contact.trim(),
      contactNormalized: normalized,
      city: input.city.trim() || BRAND_CONFIG.defaultCity,
      interest: input.interest.trim(),
      consentGranted: true,
      createdAt: new Date().toISOString(),
    };

    state.actual.waitlist.unshift(entry);
    return entry;
  });
}

export async function submitPartnerApplication(input: {
  organizationName: string;
  category: PlaceCategoryId;
  branchesCount: number;
  contactPerson: string;
  contactInfo: string;
  partnershipType: string;
  notes: string;
  loiSigned?: boolean;
}): Promise<PartnerApplication> {
  return withStateLock((state) => {
    const app: PartnerApplication = {
      id: `pa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      organizationName: input.organizationName.trim(),
      category: input.category,
      branchesCount: Math.max(1, input.branchesCount),
      contactPerson: input.contactPerson.trim(),
      contactInfo: input.contactInfo.trim(),
      partnershipType: input.partnershipType.trim(),
      notes: input.notes.trim(),
      loiSigned: Boolean(input.loiSigned),
      status: "submitted",
      createdAt: new Date().toISOString(),
    };
    state.actual.partnerApplications.unshift(app);
    return app;
  });
}

export async function submitLeadWithConsent(
  actor: SessionActor,
  input: {
    placeId: string;
    courseId?: string | null;
    applicantName: string;
    contactValue: string;
    preferredTime: string;
    leadType: LeadRecord["leadType"];
    consentGranted: boolean;
    isMinor: boolean;
    guardianConsentGranted: boolean;
  }
): Promise<LeadRecord> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "submit_lead", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    if (!input.consentGranted) {
      throw new Error("CONSENT_REQUIRED");
    }
    if (input.isMinor && !input.guardianConsentGranted) {
      throw new Error("GUARDIAN_CONSENT_REQUIRED");
    }

    const place = state.demo.places.find((p) => p.id === input.placeId);
    if (!place) throw new Error("PLACE_NOT_FOUND");
    if (!place.organizationId) {
      throw new Error("PLACE_NOT_PARTNER_FOR_LEADS");
    }

    const course = input.courseId
      ? state.demo.courses.find((c) => c.id === input.courseId) ?? null
      : null;

    const lead: LeadRecord = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      placeId: place.id,
      placeName: place.name,
      organizationId: place.organizationId,
      courseId: course?.id ?? null,
      courseTitle: course?.title ?? null,
      applicantName: input.applicantName.trim(),
      contactValue: input.contactValue.trim(),
      preferredTime: input.preferredTime.trim(),
      leadType: input.leadType,
      consentGranted: true,
      isMinor: input.isMinor,
      guardianConsentGranted: input.guardianConsentGranted,
      status: "new",
      createdAt: new Date().toISOString(),
      isDemo: place.isDemo,
    };

    state.demo.leads.unshift(lead);
    return lead;
  });
}

export async function updatePartnerLeadStatus(
  actor: SessionActor,
  leadId: string,
  status: LeadStatus
): Promise<LeadRecord> {
  return withStateLock((state) => {
    const lead = state.demo.leads.find((l) => l.id === leadId);
    if (!lead) throw new Error("LEAD_NOT_FOUND");

    const perm = checkPermission(actor, "view_consented_leads", {
      targetOrganizationId: lead.organizationId,
      targetIsDemo: lead.isDemo,
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    lead.status = status;
    return { ...lead };
  });
}

export async function getPartnerDashboardData(actor: SessionActor) {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "update_partner_occupancy", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const orgId = actor.organizationId;
    const isAdmin = actor.role === "super_admin";
    const places = state.demo.places.filter((p) =>
      isAdmin ? p.partnerStatus !== "none" : p.organizationId === orgId
    );
    const placeIds = new Set(places.map((p) => p.id));

    const bookings = state.demo.bookings.filter((b) => placeIds.has(b.placeId));
    const passes = state.demo.passes.filter((p) => placeIds.has(p.placeId));
    const checkIns = state.demo.checkIns.filter((c) => placeIds.has(c.placeId));
    const quotas = state.demo.quotas.filter((q) => placeIds.has(q.placeId));
    const offers = state.demo.offers.filter((o) => placeIds.has(o.placeId));
    const courses = state.demo.courses.filter((c) => placeIds.has(c.placeId));
    const leads = state.demo.leads.filter((l) => placeIds.has(l.placeId) && l.consentGranted);

    const todayStr = getTashkentNowParts().dateStr;
    const todayBookings = bookings.filter((b) => b.date === todayStr && b.status !== "cancelled");
    const activeVisitors = checkIns.filter((c) => c.checkedOutAt === null).length;
    const todayVisits = checkIns.filter(
      (c) => getTashkentNowParts(new Date(c.checkedInAt)).dateStr === todayStr
    ).length;
    const availableQuotas = quotas.reduce(
      (sum, q) => sum + Math.max(0, q.dailyQuota - q.usedToday),
      0
    );

    return {
      places,
      bookings,
      passes,
      checkIns,
      quotas,
      offers,
      courses,
      leads,
      kpis: {
        todayVisits,
        todayBookings: todayBookings.length,
        activeVisitors,
        availableQuotas,
        newLeads: leads.filter((l) => l.status === "new").length,
        convertedLeads: leads.filter((l) => l.status === "converted").length,
      },
    };
  }, false);
}

export async function adminCreateOrVerifyPlace(
  actor: SessionActor,
  input: {
    action: "create" | "verify";
    placeId?: string;
    verificationStatus?: VerificationStatus;
    partnerStatus?: PartnerStatus;
    loiVerified?: boolean;
    newPlace?: {
      name: string;
      district: string;
      category: PlaceCategoryId;
      address: string;
      latitude: number;
      longitude: number;
      description: string;
      freeOrPaid: "free" | "paid" | "hybrid" | "unknown";
      wifiAvailability?: boolean;
      targetScope?: "demo" | "actual";
    };
  }
): Promise<Place> {
  return withStateLock((state) => {
    const scope = input.newPlace?.targetScope ?? (actor.isDemoSession ? "demo" : "actual");
    const perm = checkPermission(actor, "admin_manage_places", {
      targetIsDemo: scope === "demo",
      requireProductionAdmin: scope === "actual",
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    if (input.action === "verify" && input.placeId) {
      const place =
        state.actual.places.find((p) => p.id === input.placeId) ??
        state.demo.places.find((p) => p.id === input.placeId);
      if (!place) throw new Error("PLACE_NOT_FOUND");

      if (actor.isDemoSession && !place.isDemo) {
        throw new Error("FORBIDDEN:Demo admin cannot verify actual records.");
      }

      const requestsActivePartner =
        input.verificationStatus === "active_partner" || input.partnerStatus === "active_partner";
      if (requestsActivePartner && !place.organizationId && !input.loiVerified) {
        throw new Error("AGREEMENT_REQUIRED:Active Partner statusi uchun LOI yoki hamkorlik kelishuvi tasdiqlanishi shart.");
      }

      if (input.verificationStatus) place.verificationStatus = input.verificationStatus;
      if (input.partnerStatus) place.partnerStatus = input.partnerStatus;
      if (requestsActivePartner) {
        place.bookingSupported = true;
        place.qrPassSupported = true;
      }
      place.lastVerifiedDate = getTashkentNowParts().dateStr;
      place.updatedAt = new Date().toISOString();

      const log: AuditLogEntry = {
        id: `aud-${Date.now()}`,
        actorUserId: actor.userId,
        actorRole: actor.role,
        action: "ADMIN_VERIFY_PLACE",
        entityType: "place",
        entityId: place.id,
        summary: `${place.name} holati: ${place.verificationStatus} / ${place.partnerStatus}`,
        isDemo: place.isDemo,
        createdAt: new Date().toISOString(),
      };
      if (place.isDemo) state.demo.auditLogs.unshift(log);
      else state.actual.auditLogs.unshift(log);

      return { ...place };
    }

    if (!input.newPlace) throw new Error("INVALID_ADMIN_PAYLOAD");
    const nowIso = new Date().toISOString();
    const id = `${scope}-plc-${Date.now()}`;
    const created: Place = {
      id,
      name: input.newPlace.name.trim(),
      slug: slugify(`${input.newPlace.name}-${input.newPlace.district}-${id.slice(-4)}`),
      organizationId: null,
      branchName: null,
      category: input.newPlace.category,
      secondaryCategories: [],
      description: input.newPlace.description.trim(),
      country: "O‘zbekiston",
      city: "Toshkent",
      district: input.newPlace.district,
      address: input.newPlace.address.trim(),
      latitude: input.newPlace.latitude,
      longitude: input.newPlace.longitude,
      phone: null,
      website: null,
      telegram: null,
      instagram: null,
      openingHours: [
        { day: "mon", open: "09:00", close: "18:00" },
        { day: "tue", open: "09:00", close: "18:00" },
        { day: "wed", open: "09:00", close: "18:00" },
        { day: "thu", open: "09:00", close: "18:00" },
        { day: "fri", open: "09:00", close: "18:00" },
        { day: "sat", open: "09:00", close: "17:00" },
        { day: "sun", open: "09:00", close: "17:00", closed: true },
      ],
      publicAccess: true,
      membershipRequirement: null,
      ageRestriction: null,
      freeOrPaid: input.newPlace.freeOrPaid,
      price: null,
      currency: "UZS",
      totalCapacity: null,
      bookableCapacity: null,
      availableSeats: null,
      capacityVerified: false,
      occupancyStatus: "unknown",
      occupancySource: "unknown",
      lastOccupancyUpdate: null,
      communityOccupancyStatus: null,
      communityOccupancyUpdatedAt: null,
      communityReportsCount: 0,
      wifiAvailability: input.newPlace.wifiAvailability ?? null,
      powerOutlets: null,
      airConditioning: null,
      quietZone: null,
      laptopFriendly: null,
      groupRooms: null,
      parking: null,
      accessibility: null,
      foodAndDrinksPolicy: null,
      qrPassSupported: false,
      bookingSupported: false,
      partnerStatus: "none",
      verificationStatus: "listed",
      dataSourceUrl: null,
      lastVerifiedDate: getTashkentNowParts().dateStr,
      isDemo: scope === "demo",
      services: [],
      photos: [],
      accessRules: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (scope === "demo") {
      state.demo.places.unshift(created);
    } else {
      state.actual.places.unshift(created);
    }

    return created;
  });
}

export async function commitAdminPlacesImport(
  actor: SessionActor,
  input: {
    rawInput: string;
    format: "csv" | "json";
    filename: string;
    sourceLabel: string;
    skipDuplicates: boolean;
    mergeRowNumbers?: number[];
    targetScope?: "demo" | "actual";
  }
) {
  return withStateLock((state) => {
    const scope = input.targetScope ?? (actor.isDemoSession ? "demo" : "actual");
    const perm = checkPermission(actor, "admin_import_csv", {
      targetIsDemo: scope === "demo",
      requireProductionAdmin: scope === "actual",
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const existingPool = [...state.actual.places, ...state.demo.places];
    const preview = previewPlacesImport(input.rawInput, input.format, existingPool);
    const duplicateByRow = new Map(preview.duplicates.map((d) => [d.rowNumber, d]));
    const mergeRows = new Set(input.mergeRowNumbers ?? []);

    const importedPlaces: Place[] = [];
    let mergedCount = 0;
    for (const valid of preview.validRows) {
      const dup = duplicateByRow.get(valid.rowNumber);
      if (dup) {
        if (mergeRows.has(valid.rowNumber)) {
          const targetPool = scope === "demo" ? state.demo.places : state.actual.places;
          const target = targetPool.find((p) => p.id === dup.matchedPlaceId);
          if (target) {
            if (valid.data.phone && !target.phone) target.phone = valid.data.phone;
            if (valid.data.website && !target.website) target.website = valid.data.website;
            if (valid.data.description) target.description = valid.data.description;
            if (valid.data.data_source_url) target.dataSourceUrl = valid.data.data_source_url;
            target.updatedAt = new Date().toISOString();
            mergedCount += 1;
          }
          continue;
        }
        if (input.skipDuplicates) {
          continue;
        }
      }
      const created = buildPlaceFromImportedRow(valid.data as ParsedCsvPlaceRow, {
        isDemo: scope === "demo",
        sourceLabel: input.sourceLabel,
      });
      if (scope === "demo") {
        state.demo.places.unshift(created);
      } else {
        state.actual.places.unshift(created);
      }
      importedPlaces.push(created);
    }

    const batch: ImportBatchRecord = {
      id: `imp-${Date.now()}`,
      filename: input.filename,
      format: input.format,
      totalRows: preview.totalRows,
      importedCount: importedPlaces.length,
      invalidCount: preview.invalidRows.length,
      duplicateCount: preview.duplicates.length,
      sourceLabel: input.sourceLabel,
      actorUserId: actor.userId,
      createdAt: new Date().toISOString(),
    };
    state.actual.importBatches.unshift(batch);

    return { batch, preview, importedCount: importedPlaces.length, mergedCount };
  });
}

export async function getInvestorDashboardSnapshot(actor: SessionActor) {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "view_investor_summary");
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const actualPlaces = state.actual.places;
    const demoPlaces = state.demo.places;

    const demoBookings = state.demo.bookings;
    const demoCompleted = demoBookings.filter((b) => b.status === "completed");
    const demoCheckedIn = demoBookings.filter((b) => b.status === "checked_in");
    const demoUniqueUsers = new Set(demoBookings.map((b) => b.userId)).size;

    // Count repeat visitors cleanly
    const visitsPerUser = new Map<string, number>();
    for (const b of demoCompleted) {
      visitsPerUser.set(b.userId, (visitsPerUser.get(b.userId) ?? 0) + 1);
    }
    const demoRepeatUsers = Array.from(visitsPerUser.values()).filter((c) => c >= 2).length;

    const districtCoverage = TASHKENT_DISTRICTS.map((district) => ({
      district,
      actualCount: actualPlaces.filter((p) => p.district === district).length,
      demoCount: demoPlaces.filter((p) => p.district === district).length,
    }));

    return {
      actual: {
        listedPlaces: actualPlaces.length,
        verifiedPlaces: actualPlaces.filter(
          (p) => p.verificationStatus === "verified" || p.verificationStatus === "active_partner"
        ).length,
        activePartners: actualPlaces.filter((p) => p.partnerStatus === "active_partner").length,
        waitlistCount: state.actual.waitlist.length,
        partnerApplicationsCount: state.actual.partnerApplications.length,
        registeredUsers: 0,
        totalBookings: 0,
        completedVisits: 0,
        dau: 0,
        wau: 0,
        mau: 0,
      },
      demo: {
        placesCount: demoPlaces.length,
        activePartnersCount: demoPlaces.filter((p) => p.partnerStatus === "active_partner").length,
        totalBookings: demoBookings.length,
        activeCheckIns: demoCheckedIn.length,
        completedVisits: demoCompleted.length,
        uniqueBookingUsers: demoUniqueUsers,
        repeatVisitors: demoRepeatUsers,
        totalLeads: state.demo.leads.length,
        convertedLeads: state.demo.leads.filter((l) => l.status === "converted").length,
        leadConversionRatePercent:
          state.demo.leads.length > 0
            ? Math.round(
                (state.demo.leads.filter((l) => l.status === "converted").length /
                  state.demo.leads.length) *
                  100
              )
            : 0,
      },
      targetCatalogTotal: BRAND_CONFIG.tashkentTargetCatalogTotal,
      districtCoverage,
      scenarios: state.scenarios,
    };
  }, false);
}

export async function getUserDashboardData(userId: string) {
  return withStateLock((state) => {
    const favoriteIds = state.demo.favoritesByUser[userId] ?? [];
    const favoritePlaces = state.demo.places.filter((p) => favoriteIds.includes(p.id));
    const bookings = state.demo.bookings.filter((b) => b.userId === userId);
    const passes = state.demo.passes.filter((p) => p.userId === userId);
    const notifications = state.demo.notifications.filter((n) => n.userId === userId);
    const visits = bookings.filter((b) => b.status === "completed" || b.status === "checked_in");

    return {
      favoriteIds,
      favoritePlaces,
      bookings,
      passes,
      notifications,
      visits,
    };
  }, false);
}

export async function toggleUserFavorite(userId: string, placeId: string) {
  return withStateLock((state) => {
    const list = state.demo.favoritesByUser[userId] ?? [];
    const exists = list.includes(placeId);
    const next = exists ? list.filter((id) => id !== placeId) : [placeId, ...list];
    state.demo.favoritesByUser[userId] = next;
    return { favorited: !exists, favoriteIds: next };
  });
}

export async function clearUserDemoPersonalData(actor: SessionActor) {
  return withStateLock((state) => {
    delete state.demo.favoritesByUser[actor.userId];
    state.demo.notifications = state.demo.notifications.filter((n) => n.userId !== actor.userId);
    for (const b of state.demo.bookings) {
      if (b.userId === actor.userId && (b.status === "confirmed" || b.status === "pending")) {
        b.status = "cancelled";
        b.updatedAt = new Date().toISOString();
      }
    }
    for (const p of state.demo.passes) {
      if (p.userId === actor.userId && p.status === "active") {
        p.status = "revoked";
        p.bookingStatus = "cancelled";
      }
    }
    state.demo.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "USER_CLEAR_DEMO_DATA",
      entityType: "user",
      entityId: actor.userId,
      summary: `${actor.displayName} o‘z demo shaxsiy ma’lumotlarini tozaladi.`,
      isDemo: true,
      createdAt: new Date().toISOString(),
    });
    return { cleared: true };
  });
}

export async function createPartnerQuota(
  actor: SessionActor,
  input: {
    placeId: string;
    title: string;
    programTag: PartnerQuota["programTag"];
    dailyQuota: number;
    timeWindow: string;
    maxDurationMinutes: number;
    newUsersOnly: boolean;
    cancellationRule: string;
  }
): Promise<PartnerQuota> {
  return withStateLock((state) => {
    const place = state.demo.places.find((p) => p.id === input.placeId);
    if (!place || !place.organizationId) throw new Error("PLACE_NOT_FOUND");
    const perm = checkPermission(actor, "manage_partner_org", {
      targetOrganizationId: place.organizationId,
      targetIsDemo: place.isDemo,
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const today = getTashkentNowParts().dateStr;
    const dates: string[] = [];
    const baseMs = Date.parse(`${today}T00:00:00Z`);
    for (let i = 0; i < 14; i += 1) {
      dates.push(new Date(baseMs + i * 86_400_000).toISOString().slice(0, 10));
    }

    const quota: PartnerQuota = {
      id: `demo-quota-${Date.now()}`,
      placeId: place.id,
      placeName: place.name,
      organizationId: place.organizationId,
      title: input.title.trim(),
      programTag: input.programTag,
      availableDates: dates,
      dailyQuota: Math.max(1, input.dailyQuota),
      usedToday: 0,
      timeWindow: input.timeWindow.trim(),
      maxDurationMinutes: Math.max(30, input.maxDurationMinutes),
      perUserLimit: 1,
      newUsersOnly: input.newUsersOnly,
      cancellationRule: input.cancellationRule.trim() || "1 soat oldin bekor qilish",
      specialRequirements: null,
      active: true,
      isDemo: true,
    };
    state.demo.quotas.unshift(quota);
    return quota;
  });
}

export async function createPartnerCourse(
  actor: SessionActor,
  input: {
    placeId: string;
    title: string;
    direction: string;
    durationText: string;
    priceUzs: number | null;
    format: CourseItem["format"];
    hasTrialLesson: boolean;
    hasMockExam: boolean;
  }
): Promise<CourseItem> {
  return withStateLock((state) => {
    const place = state.demo.places.find((p) => p.id === input.placeId);
    if (!place || !place.organizationId) throw new Error("PLACE_NOT_FOUND");
    const perm = checkPermission(actor, "manage_partner_org", {
      targetOrganizationId: place.organizationId,
      targetIsDemo: place.isDemo,
    });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const course: CourseItem = {
      id: `demo-crs-${Date.now()}`,
      placeId: place.id,
      placeName: place.name,
      organizationId: place.organizationId,
      title: input.title.trim(),
      direction: input.direction.trim(),
      durationText: input.durationText.trim(),
      priceUzs: input.priceUzs,
      priceVerified: input.priceUzs !== null,
      format: input.format,
      branchName: place.branchName ?? place.district,
      hasTrialLesson: input.hasTrialLesson,
      hasMockExam: input.hasMockExam,
      nextMockExamDate: input.hasMockExam ? getTashkentNowParts().dateStr : null,
      isDemo: true,
    };
    state.demo.courses.unshift(course);
    return course;
  });
}

export async function reviewPartnerApplication(
  actor: SessionActor,
  input: {
    applicationId: string;
    status: PartnerApplication["status"];
    loiSigned: boolean;
  }
): Promise<PartnerApplication> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "admin_verify_places", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const app = state.actual.partnerApplications.find((a) => a.id === input.applicationId);
    if (!app) throw new Error("APPLICATION_NOT_FOUND");
    if (input.status === "approved" && !input.loiSigned) {
      throw new Error("AGREEMENT_REQUIRED:Tasdiqlashdan oldin LOI yoki pilot kelishuvi qayd etilishi kerak.");
    }
    app.status = input.status;
    app.loiSigned = input.loiSigned;

    state.actual.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorUserId: actor.userId,
      actorRole: actor.role,
      action: "REVIEW_PARTNER_APPLICATION",
      entityType: "partner_application",
      entityId: app.id,
      summary: `${app.organizationName} arizasi: ${app.status} (LOI: ${app.loiSigned ? "ha" : "yo‘q"})`,
      isDemo: false,
      createdAt: new Date().toISOString(),
    });
    return { ...app };
  });
}

export async function submitPlaceReview(
  actor: SessionActor,
  input: { placeId: string; rating: number; quietnessRating: number; comment: string }
): Promise<ReviewItem> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "submit_review", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    const place = state.demo.places.find((p) => p.id === input.placeId);
    if (!place) throw new Error("PLACE_NOT_FOUND");

    const hasVisit = state.demo.bookings.some(
      (b) => b.placeId === place.id && b.userId === actor.userId && (b.status === "completed" || b.status === "checked_in")
    );

    const review: ReviewItem = {
      id: `rev-${Date.now()}`,
      placeId: place.id,
      userId: actor.userId,
      userName: actor.displayName,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      quietnessRating: Math.min(5, Math.max(1, Math.round(input.quietnessRating))),
      comment: input.comment.trim(),
      verifiedVisit: hasVisit,
      createdAt: new Date().toISOString(),
      isDemo: place.isDemo,
    };
    state.demo.reviews.unshift(review);
    return review;
  });
}

export async function submitBookAvailabilityRequest(input: {
  placeId: string;
  bookTitle: string;
  authorOrIsbn: string;
  requesterName: string;
  requesterContact: string;
  consentGranted: boolean;
}): Promise<BookAvailabilityRequest> {
  return withStateLock((state) => {
    if (!input.consentGranted) throw new Error("CONSENT_REQUIRED");
    const req: BookAvailabilityRequest = {
      id: `bkreq-${Date.now()}`,
      placeId: input.placeId,
      bookTitle: input.bookTitle.trim(),
      authorOrIsbn: input.authorOrIsbn.trim(),
      requesterName: input.requesterName.trim(),
      requesterContact: input.requesterContact.trim(),
      consentGranted: true,
      status: "pending",
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    state.demo.bookRequests.unshift(req);
    return req;
  });
}

export async function getAdminOverviewSnapshot(actor: SessionActor) {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "admin_manage_places", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    return {
      places: [...state.actual.places, ...state.demo.places],
      waitlist: state.actual.waitlist,
      partnerApplications: state.actual.partnerApplications,
      importBatches: state.actual.importBatches,
      auditLogs: [...state.actual.auditLogs, ...state.demo.auditLogs],
      bookings: state.demo.bookings,
      passes: state.demo.passes,
      leads: state.demo.leads,
      settings: state.settings,
    };
  }, false);
}

export async function updateSystemSettings(
  actor: SessionActor,
  nextSettings: Partial<SystemSettings>
): Promise<SystemSettings> {
  return withStateLock((state) => {
    const perm = checkPermission(actor, "admin_manage_settings", { targetIsDemo: true });
    if (!perm.allowed) throw new Error(`FORBIDDEN:${perm.reason}`);

    state.settings = {
      ...state.settings,
      ...nextSettings,
    };
    return { ...state.settings };
  });
}

export async function listProgramAndCatalogResources() {
  return withStateLock((state) => {
    return {
      quotas: state.demo.quotas,
      offers: state.demo.offers,
      courses: state.demo.courses,
      books: state.demo.books,
      places: state.demo.places,
    };
  }, false);
}
