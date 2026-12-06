import { describe, expect, it } from "vitest";
import {
  checkSpaceAvailability,
  evaluatePartnerQuotaEligibility,
} from "@/lib/domain/booking-engine";
import type { BookableSpace, Booking, PartnerQuota } from "@/types/domain";

describe("Booking Engine & Quota Calculations", () => {
  const quietSpace: BookableSpace = {
    id: "sp-1",
    placeId: "plc-1",
    name: "Quiet booth",
    spaceType: "quiet_room",
    capacity: 1,
    isFree: false,
    pricePerHourUzs: 40000,
    maxDurationMinutes: 180,
  };

  const existing: Booking[] = [
    {
      id: "bk-1",
      placeId: "plc-1",
      placeName: "Test",
      placeSlug: "test",
      organizationId: "org-1",
      spaceId: "sp-1",
      spaceName: "Quiet booth",
      userId: "u-1",
      userName: "User 1",
      date: "2026-12-10",
      startTime: "14:00",
      endTime: "16:00",
      timezone: "Asia/Tashkent",
      status: "confirmed",
      passId: "p-1",
      quotaId: null,
      isDemo: true,
      createdAt: "2026-12-06T10:00:00Z",
      updatedAt: "2026-12-06T10:00:00Z",
    },
  ];

  it("blocks overlapping slots when capacity is exhausted and allows non-overlapping slots", () => {
    const overlap = checkSpaceAvailability(quietSpace, existing, "2026-12-10", "15:00", "17:00");
    expect(overlap.available).toBe(false);

    const adjacent = checkSpaceAvailability(quietSpace, existing, "2026-12-10", "16:00", "18:00");
    expect(adjacent.available).toBe(true);
  });

  it("enforces maxDurationMinutes", () => {
    const tooLong = checkSpaceAvailability(quietSpace, [], "2026-12-10", "09:00", "15:00");
    expect(tooLong.available).toBe(false);
  });

  it("evaluates 30-day partner quota limits, newUsersOnly, and timeWindow", () => {
    const quota: PartnerQuota = {
      id: "q-1",
      placeId: "plc-1",
      placeName: "Test",
      organizationId: "org-1",
      title: "30 kun",
      programTag: "30_days_30_places",
      availableDates: ["2026-12-10"],
      dailyQuota: 3,
      usedToday: 2,
      timeWindow: "09:00-18:00",
      maxDurationMinutes: 180,
      perUserLimit: 1,
      newUsersOnly: true,
      cancellationRule: "1h",
      specialRequirements: null,
      active: true,
      isDemo: true,
    };

    expect(
      evaluatePartnerQuotaEligibility(quota, {
        date: "2026-12-10",
        startTime: "10:00",
        endTime: "12:00",
        userPastUsesForQuota: 0,
        isNewUser: true,
      }).eligible
    ).toBe(true);

    expect(
      evaluatePartnerQuotaEligibility(quota, {
        date: "2026-12-10",
        startTime: "10:00",
        endTime: "12:00",
        userPastUsesForQuota: 0,
        isNewUser: false,
      }).eligible
    ).toBe(false);

    expect(
      evaluatePartnerQuotaEligibility(quota, {
        date: "2026-12-10",
        startTime: "17:00",
        endTime: "19:00",
        userPastUsesForQuota: 0,
        isNewUser: true,
      }).eligible
    ).toBe(false);
  });
});
