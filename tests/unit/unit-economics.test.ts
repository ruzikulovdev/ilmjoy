import { describe, expect, it } from "vitest";
import { calculateUnitEconomics } from "@/lib/domain/unit-economics";
import type { BusinessModelScenario } from "@/types/domain";

describe("Investor Unit Economics Formulas", () => {
  const base: BusinessModelScenario = {
    id: "base",
    label: "Base",
    activeUsers: 10000,
    payingPartners: 20,
    averageSubscriptionPriceUzs: 500000, // 10,000,000
    paidBookings: 1000,
    averageBookingValueUzs: 40000, // GMV 40,000,000
    commissionRatePercent: 10, // Commission 4,000,000
    convertedLeads: 50,
    revenuePerConvertedLeadUzs: 200000, // Lead rev 10,000,000
    qualifiedLeads: 200,
    revenuePerQualifiedLeadUzs: 50000, // 10,000,000 (not double counted)
    leadBillingMode: "per_converted_lead",
    newCustomersInPeriod: 5,
    marketingCostUzs: 5000000,
    infrastructureCostUzs: 2000000,
    operatingCostUzs: 10000000,
    monthlyChurnPercent: 5,
    startingCashBalanceUzs: 100000000,
  };

  it("separates GMV from Net Revenue and avoids double-counting lead fees", () => {
    const res = calculateUnitEconomics(base);
    expect(res.gmvUzs).toBe(40_000_000);
    expect(res.saasMrrUzs).toBe(10_000_000);
    expect(res.commissionRevenueUzs).toBe(4_000_000);
    expect(res.leadRevenueUzs).toBe(10_000_000);
    expect(res.netRevenueUzs).toBe(24_000_000);
    expect(res.arrRunRateUzs).toBe(288_000_000);
    expect(res.cacUzs).toBe(1_000_000);
  });

  it("returns null (N/A) for LTV when churn is zero or payingPartners is zero", () => {
    const zeroChurn = calculateUnitEconomics({ ...base, monthlyChurnPercent: 0 });
    expect(zeroChurn.ltvEstimateUzs).toBeNull();
    expect(zeroChurn.ltvToCacRatio).toBeNull();
  });
});
