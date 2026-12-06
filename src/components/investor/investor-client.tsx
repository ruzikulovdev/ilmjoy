"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TARGET_CATALOG_BREAKDOWN } from "@/config/brand";
import { calculateUnitEconomics } from "@/lib/domain/unit-economics";
import { Badge, Card, Input, Select } from "@/components/ui/primitives";
import { formatCurrencyUzs } from "@/lib/utils";
import type { BusinessModelScenario } from "@/types/domain";

export interface InvestorSnapshotData {
  actual: {
    listedPlaces: number;
    verifiedPlaces: number;
    activePartners: number;
    waitlistCount: number;
    partnerApplicationsCount: number;
    registeredUsers: number;
    totalBookings: number;
    completedVisits: number;
    dau: number;
    wau: number;
    mau: number;
  };
  demo: {
    placesCount: number;
    activePartnersCount: number;
    totalBookings: number;
    activeCheckIns: number;
    completedVisits: number;
    uniqueBookingUsers: number;
    repeatVisitors: number;
    totalLeads: number;
    convertedLeads: number;
    leadConversionRatePercent: number;
  };
  targetCatalogTotal: number;
  districtCoverage: Array<{
    district: string;
    actualCount: number;
    demoCount: number;
  }>;
  scenarios: BusinessModelScenario[];
}

export function DataIntegrityLegend() {
  return (
    <div className="surface-card flex flex-wrap items-center gap-2 rounded-2xl p-3.5 text-xs">
      <span className="font-bold text-foreground mr-1">Ma’lumot aniqligi (Data Integrity):</span>
      <Badge variant="success">ACTUAL — Haqiqiy yozuvlar</Badge>
      <Badge variant="outline">DEMO — Interaktiv namuna</Badge>
      <Badge variant="accent">FORECAST — Moliyaviy prognoz</Badge>
      <Badge variant="neutral">TARGET — Kelajakdagi maqsad (850)</Badge>
    </div>
  );
}

export function InvestorOverviewClient({ snapshot }: { snapshot: InvestorSnapshotData }) {
  const baseScenario =
    snapshot.scenarios.find((s) => s.id === "base") ?? snapshot.scenarios[0];
  const baseEcon = calculateUnitEconomics(baseScenario);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          ILMJOY Investor Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Haqiqiy traction, interaktiv Demo natijalari va Toshkent bozori iqtisodiyoti
        </p>
      </div>

      <DataIntegrityLegend />

      {/* ACTUAL Metrics */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Badge variant="success">ACTUAL</Badge>
          <h2 className="text-sm font-bold text-foreground">
            Haqiqiy platforma ko‘rsatkichlari (Soxta ma’lumot qo‘shilmagan)
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Real Waitlist</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {snapshot.actual.waitlistCount}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Hamkorlik arizalari</p>
            <p className="mt-1 text-2xl font-extrabold">
              {snapshot.actual.partnerApplicationsCount}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Tasdiqlangan real obyektlar</p>
            <p className="mt-1 text-2xl font-extrabold">{snapshot.actual.verifiedPlaces}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Faol real hamkorlar</p>
            <p className="mt-1 text-2xl font-extrabold">{snapshot.actual.activePartners}</p>
          </Card>
        </div>
      </div>

      {/* DEMO Metrics */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Badge variant="outline">DEMO</Badge>
          <h2 className="text-sm font-bold text-foreground">
            Jonli Demo ekotizimi natijalari (Bron → Check-in bo‘lganda o‘zgaradi)
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Demo Maskanlar</p>
            <p className="mt-1 text-2xl font-extrabold">{snapshot.demo.placesCount}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Demo Bronlar</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {snapshot.demo.totalBookings}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Faol Check-in</p>
            <p className="mt-1 text-2xl font-extrabold">{snapshot.demo.activeCheckIns}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Yakunlangan tashriflar</p>
            <p className="mt-1 text-2xl font-extrabold">{snapshot.demo.completedVisits}</p>
          </Card>
        </div>
      </div>

      {/* FORECAST + TARGET */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <Badge variant="accent">FORECAST (Base Pilot)</Badge>
          <h3 className="mt-2 text-lg font-bold text-foreground">
            Kutilayotgan oylik sof daromad (Net Revenue)
          </h3>
          <p className="mt-1 text-2xl font-extrabold text-primary">
            {formatCurrencyUzs(baseEcon.netRevenueUzs)} / oy
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            ARR Run Rate: {formatCurrencyUzs(baseEcon.arrRunRateUzs)} • GMV:{" "}
            {formatCurrencyUzs(baseEcon.gmvUzs)}
          </p>
        </Card>

        <Card className="p-5">
          <Badge variant="neutral">TARGET</Badge>
          <h3 className="mt-2 text-lg font-bold text-foreground">
            Toshkent katalog maqsadi
          </h3>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {snapshot.targetCatalogTotal} ta maskan
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Kelajakdagi katalog qamrovi maqsadi — hozirda tasdiqlangan hamkorlar sifatida
            ko‘rsatilmaydi.
          </p>
        </Card>
      </div>
    </div>
  );
}

export function InvestorMarketClient({ snapshot }: { snapshot: InvestorSnapshotData }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Market Opportunity (Toshkent)</h1>
        <p className="text-sm text-muted-foreground">
          12 tuman kesimida Demo qamrovi va 850 ta obyektlik kelajakdagi katalog maqsadi
        </p>
      </div>

      <DataIntegrityLegend />

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-foreground">
            Tumanlar bo‘yicha qamrov (Demo vs Actual)
          </h2>
          <Badge variant="outline">DEMO + ACTUAL</Badge>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={snapshot.districtCoverage}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="district" fontSize={11} angle={-20} textAnchor="end" height={54} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="demoCount" name="Demo obyektlar" fill="#164E3B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="actualCount" name="Actual obyektlar" fill="#D4A65A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-foreground">
            Katalog kengayish maqsadi (850 ta obyekt)
          </h2>
          <Badge variant="neutral">TARGET (Kelajakdagi maqsad)</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                <th className="py-2">Kategoriya</th>
                <th className="py-2 text-right">Maqsadli son</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TARGET_CATALOG_BREAKDOWN.map((row) => (
                <tr key={row.key}>
                  <td className="py-2.5 font-medium">{row.labelUz}</td>
                  <td className="py-2.5 text-right font-bold">{row.target}</td>
                </tr>
              ))}
              <tr className="font-extrabold">
                <td className="py-2.5">Jami Toshkent maqsadi</td>
                <td className="py-2.5 text-right text-primary">
                  {snapshot.targetCatalogTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function InvestorTractionClient({ snapshot }: { snapshot: InvestorSnapshotData }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Traction (Haqiqiy vs Demo)</h1>
        <p className="text-sm text-muted-foreground">
          Haqiqiy foydalanuvchilar bo‘lmaganda ko‘rsatkichlar halol 0 sifatida ko‘rsatiladi
        </p>
      </div>

      <DataIntegrityLegend />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5 space-y-3">
          <Badge variant="success">ACTUAL TRACTION</Badge>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Waitlist</dt>
              <dd className="text-xl font-bold">{snapshot.actual.waitlistCount}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Registered Users</dt>
              <dd className="text-xl font-bold">{snapshot.actual.registeredUsers}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">DAU / WAU / MAU</dt>
              <dd className="text-base font-bold">
                {snapshot.actual.dau} / {snapshot.actual.wau} / {snapshot.actual.mau}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Total Bookings / Visits</dt>
              <dd className="text-base font-bold">
                {snapshot.actual.totalBookings} / {snapshot.actual.completedVisits}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5 space-y-3">
          <Badge variant="outline">DEMO TRACTION (Interaktiv)</Badge>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Demo Bronlar</dt>
              <dd className="text-xl font-bold text-primary">{snapshot.demo.totalBookings}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Yakunlangan tashriflar</dt>
              <dd className="text-xl font-bold">{snapshot.demo.completedVisits}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Takroriy tashrifchilar</dt>
              <dd className="text-xl font-bold">{snapshot.demo.repeatVisitors}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Lead Conversion</dt>
              <dd className="text-xl font-bold">{snapshot.demo.leadConversionRatePercent}%</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}

export function InvestorUnitEconomicsClient({
  scenarios,
}: {
  scenarios: BusinessModelScenario[];
}) {
  const [scenarioId, setScenarioId] = useState<BusinessModelScenario["id"]>("base");
  const [params, setParams] = useState<BusinessModelScenario>(
    () => scenarios.find((s) => s.id === "base") ?? scenarios[0]
  );

  const handleSelectScenario = (id: BusinessModelScenario["id"]) => {
    setScenarioId(id);
    const found = scenarios.find((s) => s.id === id);
    if (found) setParams({ ...found });
  };

  const result = useMemo(() => calculateUnitEconomics(params), [params]);

  const revenueChartData = [
    { name: "SaaS Obuna", value: Math.round(result.saasMrrUzs / 1_000_000) },
    { name: "Bron Komissiya", value: Math.round(result.commissionRevenueUzs / 1_000_000) },
    { name: "Lead / Ariza", value: Math.round(result.leadRevenueUzs / 1_000_000) },
  ];

  const updateNum = (key: keyof BusinessModelScenario, val: string) => {
    setParams((prev) => ({ ...prev, [key]: Math.max(0, Number(val) || 0) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="accent">FORECAST MODEL</Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground">
            Interactive Unit Economics Calculator
          </h1>
          <p className="text-xs text-muted-foreground">
            GMV va Sof Daromad (Net Revenue) alohida hisoblanadi; bir ariza ikki marta
            hisoblanmaydi.
          </p>
        </div>

        <div className="flex gap-1.5">
          {scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectScenario(s.id)}
              className={
                scenarioId === s.id
                  ? "min-h-10 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground cursor-pointer"
                  : "min-h-10 rounded-xl border border-border bg-card px-3.5 text-xs font-medium cursor-pointer"
              }
            >
              {s.id === "conservative"
                ? "Conservative"
                : s.id === "base"
                  ? "Base"
                  : "Optimistic"}
            </button>
          ))}
        </div>
      </div>

      {/* Calculated KPI Outputs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Net Revenue (MRR + Fee)</p>
          <p className="mt-1 text-lg font-extrabold text-primary">
            {formatCurrencyUzs(result.netRevenueUzs)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">ARR Run Rate</p>
          <p className="mt-1 text-lg font-extrabold">{formatCurrencyUzs(result.arrRunRateUzs)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">GMV (Platforma aylanmasi)</p>
          <p className="mt-1 text-lg font-extrabold">{formatCurrencyUzs(result.gmvUzs)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Gross Profit / Margin</p>
          <p className="mt-1 text-lg font-extrabold">
            {result.grossMarginPercent !== null ? `${result.grossMarginPercent.toFixed(1)}%` : "N/A"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">CAC (Yangi mijozga)</p>
          <p className="mt-1 text-lg font-extrabold">
            {result.cacUzs !== null ? formatCurrencyUzs(result.cacUzs) : "N/A"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">LTV Estimate</p>
          <p className="mt-1 text-lg font-extrabold">
            {result.ltvEstimateUzs !== null ? formatCurrencyUzs(result.ltvEstimateUzs) : "N/A"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">LTV / CAC</p>
          <p className="mt-1 text-lg font-extrabold text-primary">
            {result.ltvToCacRatio !== null ? `${result.ltvToCacRatio.toFixed(2)}x` : "N/A"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Burn Rate & Runway</p>
          <p className="mt-1 text-sm font-extrabold">
            {result.monthlyBurnRateUzs === 0
              ? "Foydali (Burn = 0)"
              : `${formatCurrencyUzs(result.monthlyBurnRateUzs)} • ${
                  result.runwayMonths !== null ? `${result.runwayMonths.toFixed(1)} oy` : "∞"
                }`}
          </p>
        </Card>
      </div>

      {/* Inputs + Chart */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-5 grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <label className="font-semibold text-muted-foreground">Faol foydalanuvchilar (MAU)</label>
            <Input
              type="number"
              value={params.activeUsers}
              onChange={(e) => updateNum("activeUsers", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">To‘lovchi hamkorlar</label>
            <Input
              type="number"
              value={params.payingPartners}
              onChange={(e) => updateNum("payingPartners", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">O‘rtacha SaaS obuna (UZS)</label>
            <Input
              type="number"
              value={params.averageSubscriptionPriceUzs}
              onChange={(e) => updateNum("averageSubscriptionPriceUzs", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Pullik bronlar soni</label>
            <Input
              type="number"
              value={params.paidBookings}
              onChange={(e) => updateNum("paidBookings", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">O‘rtacha bron qiymati (UZS)</label>
            <Input
              type="number"
              value={params.averageBookingValueUzs}
              onChange={(e) => updateNum("averageBookingValueUzs", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Komissiya (%)</label>
            <Input
              type="number"
              value={params.commissionRatePercent}
              onChange={(e) => updateNum("commissionRatePercent", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Lead billing rejimi</label>
            <Select
              value={params.leadBillingMode}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  leadBillingMode: e.target.value as BusinessModelScenario["leadBillingMode"],
                }))
              }
            >
              <option value="per_converted_lead">Konversiya bo‘yicha (1x)</option>
              <option value="per_qualified_lead">Sifatli ariza bo‘yicha (1x)</option>
            </Select>
          </div>
          {params.leadBillingMode === "per_converted_lead" ? (
            <>
              <div>
                <label className="font-semibold text-muted-foreground">Converted Leads</label>
                <Input
                  type="number"
                  value={params.convertedLeads}
                  onChange={(e) => updateNum("convertedLeads", e.target.value)}
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Daromad / Conversion (UZS)</label>
                <Input
                  type="number"
                  value={params.revenuePerConvertedLeadUzs}
                  onChange={(e) => updateNum("revenuePerConvertedLeadUzs", e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="font-semibold text-muted-foreground">Qualified Leads</label>
                <Input
                  type="number"
                  value={params.qualifiedLeads}
                  onChange={(e) => updateNum("qualifiedLeads", e.target.value)}
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground">Daromad / Sifatli ariza (UZS)</label>
                <Input
                  type="number"
                  value={params.revenuePerQualifiedLeadUzs}
                  onChange={(e) => updateNum("revenuePerQualifiedLeadUzs", e.target.value)}
                />
              </div>
            </>
          )}
          <div>
            <label className="font-semibold text-muted-foreground">Davrdagi yangi mijozlar (CAC uchun)</label>
            <Input
              type="number"
              value={params.newCustomersInPeriod}
              onChange={(e) => updateNum("newCustomersInPeriod", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Marketing xarajati (UZS)</label>
            <Input
              type="number"
              value={params.marketingCostUzs}
              onChange={(e) => updateNum("marketingCostUzs", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Infratuzilma xarajati (UZS)</label>
            <Input
              type="number"
              value={params.infrastructureCostUzs}
              onChange={(e) => updateNum("infrastructureCostUzs", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Operatsion xarajat (UZS)</label>
            <Input
              type="number"
              value={params.operatingCostUzs}
              onChange={(e) => updateNum("operatingCostUzs", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Oylik Churn (%)</label>
            <Input
              type="number"
              step="0.5"
              value={params.monthlyChurnPercent}
              onChange={(e) => updateNum("monthlyChurnPercent", e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold text-muted-foreground">Boshlang‘ich kassa balansi (UZS)</label>
            <Input
              type="number"
              value={params.startingCashBalanceUzs}
              onChange={(e) => updateNum("startingCashBalanceUzs", e.target.value)}
            />
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-foreground mb-3">
              Daromad tarkibi (mln so‘m / oy)
            </h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#164E3B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
            <p>
              <strong>ARPU (Hamkor boshiga):</strong>{" "}
              {result.arpuUzs !== null ? formatCurrencyUzs(result.arpuUzs) : "N/A"}
            </p>
            <p>
              <strong>Contribution Margin:</strong> {formatCurrencyUzs(result.contributionMarginUzs)}
            </p>
            <p>
              <strong>Break-even hamkorlar soni:</strong>{" "}
              {result.breakEvenPartners !== null ? `${result.breakEvenPartners} ta hamkor` : "N/A"}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
