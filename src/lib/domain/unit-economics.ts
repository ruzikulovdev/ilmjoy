import type { BusinessModelScenario } from "@/types/domain";

export interface UnitEconomicsResult {
  saasMrrUzs: number;
  gmvUzs: number;
  commissionRevenueUzs: number;
  leadRevenueUzs: number;
  netRevenueUzs: number;
  arrRunRateUzs: number;
  grossProfitUzs: number;
  grossMarginPercent: number | null;
  cacUzs: number | null;
  arpuUzs: number | null;
  ltvEstimateUzs: number | null;
  ltvToCacRatio: number | null;
  contributionMarginUzs: number;
  monthlyBurnRateUzs: number;
  runwayMonths: number | null; // null = profitable / self-sustaining
  breakEvenPartners: number | null;
}

/**
 * Computes startup unit economics strictly separating GMV from Platform Net Revenue,
 * using newCustomersInPeriod for CAC, returning null (displayed as N/A) when LTV
 * inputs are insufficient, and preventing double counting of lead vs conversion fees.
 */
export function calculateUnitEconomics(input: BusinessModelScenario): UnitEconomicsResult {
  const payingPartners = Math.max(0, input.payingPartners);
  const saasMrrUzs = payingPartners * Math.max(0, input.averageSubscriptionPriceUzs);
  const gmvUzs = Math.max(0, input.paidBookings) * Math.max(0, input.averageBookingValueUzs);
  const commissionRate = Math.min(100, Math.max(0, input.commissionRatePercent)) / 100;
  const commissionRevenueUzs = gmvUzs * commissionRate;

  // Prevent double counting: bill either per qualified lead OR per converted lead, never both on the same cohort.
  const leadRevenueUzs =
    input.leadBillingMode === "per_converted_lead"
      ? Math.max(0, input.convertedLeads) * Math.max(0, input.revenuePerConvertedLeadUzs)
      : Math.max(0, input.qualifiedLeads) * Math.max(0, input.revenuePerQualifiedLeadUzs);

  const netRevenueUzs = saasMrrUzs + commissionRevenueUzs + leadRevenueUzs;
  const arrRunRateUzs = netRevenueUzs * 12;

  const infra = Math.max(0, input.infrastructureCostUzs);
  const marketing = Math.max(0, input.marketingCostUzs);
  const operating = Math.max(0, input.operatingCostUzs);

  const grossProfitUzs = netRevenueUzs - infra;
  const grossMarginPercent = netRevenueUzs > 0 ? (grossProfitUzs / netRevenueUzs) * 100 : null;

  // CAC must use new customers acquired in that period.
  const cacUzs = input.newCustomersInPeriod > 0 ? marketing / input.newCustomersInPeriod : null;

  const arpuUzs = payingPartners > 0 ? netRevenueUzs / payingPartners : null;
  const churnDecimal = Math.max(0, input.monthlyChurnPercent) / 100;

  let ltvEstimateUzs: number | null = null;
  if (arpuUzs !== null && churnDecimal > 0 && grossMarginPercent !== null) {
    const grossMarginRatio = Math.max(0, grossMarginPercent / 100);
    ltvEstimateUzs = (arpuUzs * grossMarginRatio) / churnDecimal;
  }

  const ltvToCacRatio =
    ltvEstimateUzs !== null && cacUzs !== null && cacUzs > 0 ? ltvEstimateUzs / cacUzs : null;

  const contributionMarginUzs = grossProfitUzs - marketing;
  const totalMonthlyCosts = infra + marketing + operating;
  const monthlyBurnRateUzs = Math.max(0, totalMonthlyCosts - netRevenueUzs);
  const runwayMonths =
    monthlyBurnRateUzs > 0 ? Math.max(0, input.startingCashBalanceUzs) / monthlyBurnRateUzs : null;

  let breakEvenPartners: number | null = null;
  if (arpuUzs !== null && arpuUzs > 0 && grossMarginPercent !== null && grossMarginPercent > 0) {
    const contributionPerPartner = arpuUzs * (grossMarginPercent / 100);
    const fixedCosts = infra + operating + marketing;
    breakEvenPartners = Math.ceil(fixedCosts / contributionPerPartner);
  }

  return {
    saasMrrUzs,
    gmvUzs,
    commissionRevenueUzs,
    leadRevenueUzs,
    netRevenueUzs,
    arrRunRateUzs,
    grossProfitUzs,
    grossMarginPercent,
    cacUzs,
    arpuUzs,
    ltvEstimateUzs,
    ltvToCacRatio,
    contributionMarginUzs,
    monthlyBurnRateUzs,
    runwayMonths,
    breakEvenPartners,
  };
}
