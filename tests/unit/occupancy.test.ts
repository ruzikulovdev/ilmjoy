import { describe, expect, it } from "vitest";
import {
  evaluateOccupancyFreshness,
  getDisplayOccupancyStatus,
  getReliableAvailableSeats,
} from "@/lib/domain/occupancy";

describe("Occupancy Freshness & Capacity Rules", () => {
  const now = Date.parse("2026-12-06T12:00:00Z");

  it("classifies <=15 min as fresh, 15-60 min as aging, >60 min as stale", () => {
    expect(evaluateOccupancyFreshness("2026-12-06T11:50:00Z", undefined, now).freshness).toBe(
      "fresh"
    );
    expect(evaluateOccupancyFreshness("2026-12-06T11:30:00Z", undefined, now).freshness).toBe(
      "aging"
    );
    expect(evaluateOccupancyFreshness("2026-12-06T10:40:00Z", undefined, now).freshness).toBe(
      "stale"
    );
    expect(evaluateOccupancyFreshness(null, undefined, now).freshness).toBe("unknown");
  });

  it("respects custom admin thresholds", () => {
    const custom = { freshnessMinutes: 5, agingMinutes: 20 };
    expect(evaluateOccupancyFreshness("2026-12-06T11:50:00Z", custom, now).freshness).toBe(
      "aging"
    );
    expect(evaluateOccupancyFreshness("2026-12-06T11:30:00Z", custom, now).freshness).toBe(
      "stale"
    );
  });

  it("downgrades stale occupancy status to unknown instead of showing stale status as real-time", () => {
    const res = getDisplayOccupancyStatus(
      { occupancyStatus: "empty", lastOccupancyUpdate: "2026-12-06T10:00:00Z" },
      undefined,
      now
    );
    expect(res.effectiveStatus).toBe("unknown");
    expect(res.freshness.isReliableRealtime).toBe(false);
  });

  it("returns null for unverified or stale availableSeats instead of coercing to 0", () => {
    expect(
      getReliableAvailableSeats(
        {
          availableSeats: 10,
          capacityVerified: false,
          occupancyStatus: "empty",
          lastOccupancyUpdate: "2026-12-06T11:55:00Z",
        },
        undefined,
        now
      )
    ).toBeNull();

    expect(
      getReliableAvailableSeats(
        {
          availableSeats: 10,
          capacityVerified: true,
          occupancyStatus: "empty",
          lastOccupancyUpdate: "2026-12-06T11:55:00Z",
        },
        undefined,
        now
      )
    ).toBe(10);
  });
});
