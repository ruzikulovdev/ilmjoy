"use client";

import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, QrCode, ShieldAlert } from "lucide-react";
import { OccupancyBadge } from "@/components/places/occupancy-badge";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { formatCurrencyUzs } from "@/lib/utils";
import type {
  Booking,
  CheckInRecord,
  CourseItem,
  LeadRecord,
  LeadStatus,
  OccupancyStatus,
  PartnerOffer,
  PartnerQuota,
  Place,
  StudyPass,
} from "@/types/domain";

export interface PartnerDataPayload {
  places: Place[];
  bookings: Booking[];
  passes: StudyPass[];
  checkIns: CheckInRecord[];
  quotas: PartnerQuota[];
  offers: PartnerOffer[];
  courses: CourseItem[];
  leads: LeadRecord[];
  kpis: {
    todayVisits: number;
    todayBookings: number;
    activeVisitors: number;
    availableQuotas: number;
    newLeads: number;
    convertedLeads: number;
  };
}

export function PartnerQuickOccupancyWidget({
  places,
  onUpdated,
}: {
  places: Place[];
  onUpdated?: (updated: Place) => void;
}) {
  const { pushToast } = useApp();
  const [selectedPlaceId, setSelectedPlaceId] = useState(places[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  const selected = places.find((p) => p.id === selectedPlaceId) ?? places[0];

  const handleSetOccupancy = async (status: Exclude<OccupancyStatus, "unknown">) => {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch("/api/occupancy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "partner",
          placeId: selected.id,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ title: "Yangilanmadi", description: data.error, variant: "error" });
        return;
      }
      onUpdated?.(data.place);
      pushToast({
        title: `${selected.name} bandligi yangilandi`,
        description: `Yangi holat: ${status}`,
        variant: "success",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!selected) {
    return (
      <Card className="p-5">
        <p className="text-sm text-muted-foreground">Ushbu tashkilotga biriktirilgan filial yo‘q.</p>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Tezkor Bandlik Yangilash</h2>
          <p className="text-xs text-muted-foreground">
            1 ta bosish bilan barcha foydalanuvchilar ko‘radigan holatni yangilang
          </p>
        </div>
        <Select
          aria-label="Filialni tanlang"
          value={selected.id}
          onChange={(e) => setSelectedPlaceId(e.target.value)}
          className="w-full sm:w-72"
        >
          {places.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3">
        <span className="text-xs font-semibold text-muted-foreground">Joriy holat:</span>
        <OccupancyBadge status={selected.occupancyStatus} source={selected.occupancySource} showSource />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSetOccupancy("empty")}
          className="min-h-16 rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/12 text-lg font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer transition-colors"
        >
          BO‘SH
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSetOccupancy("moderate")}
          className="min-h-16 rounded-2xl border-2 border-amber-500/40 bg-amber-500/12 text-lg font-extrabold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer transition-colors"
        >
          O‘RTACHA
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSetOccupancy("full")}
          className="min-h-16 rounded-2xl border-2 border-red-500/40 bg-red-500/12 text-lg font-extrabold text-red-700 dark:text-red-300 hover:bg-red-500/20 cursor-pointer transition-colors"
        >
          TO‘LA
        </button>
      </div>
    </Card>
  );
}

export function PartnerQrScannerWidget({
  passes,
  bookings,
  onCheckedInOrOut,
}: {
  passes: StudyPass[];
  bookings: Booking[];
  onCheckedInOrOut?: () => void;
}) {
  const { pushToast } = useApp();
  const [tokenInput, setTokenInput] = useState(passes.find((p) => p.status === "active")?.qrToken ?? "");
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResultMsg(null);
    try {
      const res = await fetch("/api/passes/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "checkin", qrToken: tokenInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResultMsg({ ok: false, text: `Rad etildi: ${data.error}` });
        pushToast({ title: "QR Check-in rad etildi", description: data.error, variant: "error" });
        return;
      }
      setResultMsg({
        ok: true,
        text: `Tasdiqlandi! ${data.pass.userDisplayName} (${data.pass.passCode}) Check-in qilindi.`,
      });
      pushToast({ title: "QR Check-in tasdiqlandi!", variant: "success" });
      onCheckedInOrOut?.();
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async (bookingId: string) => {
    const res = await fetch("/api/passes/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "checkout", bookingId }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Check-out xatosi", description: data.error, variant: "error" });
      return;
    }
    pushToast({ title: "Tashrif yakunlandi (Check-out)", variant: "success" });
    onCheckedInOrOut?.();
  };

  const checkedInBookings = bookings.filter((b) => b.status === "checked_in");

  return (
    <div className="space-y-4">
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">QR Study Pass Scanner & Tekshiruv</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Token serverda imzo, amal qilish muddati, hamkor scope va qayta ishlatilmaganlik
          bo‘yicha tekshiriladi.
        </p>

        {passes.filter((p) => p.status === "active").length > 0 && (
          <div className="rounded-xl border border-border bg-secondary/40 p-3 space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Demo uchun faol QR Passlardan birini tanlang:
            </p>
            <div className="flex flex-wrap gap-2">
              {passes
                .filter((p) => p.status === "active")
                .map((p) => (
                  <Button
                    key={p.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setTokenInput(p.qrToken)}
                  >
                    {p.passCode} ({p.userDisplayName})
                  </Button>
                ))}
            </div>
          </div>
        )}

        <form onSubmit={handleCheckIn} className="space-y-3">
          <Input
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="ILMJOY1.... QR tokenini kiriting"
            required
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Tekshirilmoqda..." : "QR Check-in tasdiqlash"}
          </Button>
        </form>

        {resultMsg && (
          <div
            className={
              resultMsg.ok
                ? "flex items-center gap-2 rounded-xl bg-emerald-500/12 p-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                : "flex items-center gap-2 rounded-xl bg-red-500/12 p-3 text-sm font-semibold text-red-700 dark:text-red-300"
            }
          >
            {resultMsg.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0" />
            )}
            <span>{resultMsg.text}</span>
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6 space-y-3">
        <h3 className="text-base font-bold text-foreground">
          Hozir maskanda bo‘lgan tashrifchilar ({checkedInBookings.length})
        </h3>
        {checkedInBookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">Hozircha faol check-in qilingan mehmon yo‘q.</p>
        ) : (
          <div className="space-y-2">
            {checkedInBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{b.userName}</p>
                  <p className="text-xs text-muted-foreground">
                    {b.placeName} • {b.spaceName} ({b.startTime}–{b.endTime})
                  </p>
                </div>
                <Button type="button" size="sm" variant="secondary" onClick={() => handleCheckOut(b.id)}>
                  Check-out qilish
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export function PartnerOverviewClient({ initialData }: { initialData: PartnerDataPayload }) {
  const [data, setData] = useState(initialData);

  const refreshData = async () => {
    const res = await fetch("/api/partner/dashboard");
    if (res.ok) {
      const next = await res.json();
      setData(next);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Hamkor Boshqaruv Paneli</h1>
        <p className="text-sm text-muted-foreground">
          Bandlikni yangilang, bronlarni kuzating va QR Study Passlarni tekshiring
        </p>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Bugungi tashriflar</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{data.kpis.todayVisits}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Bugungi bronlar</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{data.kpis.todayBookings}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Faol tashrifchilar</p>
          <p className="mt-1 text-2xl font-extrabold text-primary">{data.kpis.activeVisitors}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Mavjud kvotalar</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{data.kpis.availableQuotas}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Yangi arizalar</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{data.kpis.newLeads}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Mijozga aylangan</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{data.kpis.convertedLeads}</p>
        </Card>
      </div>

      <PartnerQuickOccupancyWidget
        places={data.places}
        onUpdated={(updated) =>
          setData((prev) => ({
            ...prev,
            places: prev.places.map((p) => (p.id === updated.id ? updated : p)),
          }))
        }
      />

      <PartnerQrScannerWidget
        passes={data.passes}
        bookings={data.bookings}
        onCheckedInOrOut={refreshData}
      />
    </div>
  );
}

export function PartnerBookingsClient({ initialBookings }: { initialBookings: Booking[] }) {
  const { pushToast } = useApp();
  const [bookings, setBookings] = useState(initialBookings);
  const [tab, setTab] = useState<"all" | "active" | "cancelled">("all");

  const filtered = bookings.filter((b) => {
    if (tab === "active") return b.status === "confirmed" || b.status === "checked_in";
    if (tab === "cancelled") return b.status === "cancelled" || b.status === "no_show";
    return true;
  });

  const handleBookingAction = async (id: string, action: "checkout" | "no_show" | "cancel") => {
    const url = action === "checkout" ? "/api/passes/verify" : `/api/bookings/${id}/cancel`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        action === "checkout" ? { action: "checkout", bookingId: id } : { action }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Amal bajarilmadi", description: data.error, variant: "error" });
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    pushToast({
      title:
        action === "checkout"
          ? "Check-out bajarildi"
          : action === "no_show"
            ? "Bron No-show deb belgilandi"
            : "Bron bekor qilindi",
      variant: "success",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-foreground">Bronlar boshqaruvi</h1>
        <div className="flex gap-1.5">
          {(["all", "active", "cancelled"] as const).map((k) => (
            <Button
              key={k}
              type="button"
              size="sm"
              variant={tab === k ? "default" : "outline"}
              onClick={() => setTab(k)}
            >
              {k === "all" ? "Barchasi" : k === "active" ? "Faol" : "Bekor qilingan"}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">Bronlar topilmadi.</Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((b) => (
            <Card key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge>{b.status}</Badge>
                  <span className="text-xs text-muted-foreground">{b.date}</span>
                </div>
                <p className="mt-1 font-bold text-foreground">
                  {b.userName} — {b.placeName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {b.spaceName} ({b.startTime}–{b.endTime})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {b.status === "checked_in" && (
                  <Button type="button" size="sm" onClick={() => handleBookingAction(b.id, "checkout")}>
                    Check-out
                  </Button>
                )}
                {(b.status === "confirmed" || b.status === "pending") && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleBookingAction(b.id, "no_show")}
                    >
                      No-show
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleBookingAction(b.id, "cancel")}
                    >
                      Bekor qilish
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function PartnerLeadsClient({ initialLeads }: { initialLeads: LeadRecord[] }) {
  const { pushToast } = useApp();
  const [leads, setLeads] = useState(initialLeads);

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
      pushToast({ title: "Lead holati yangilandi", variant: "success" });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Kelgan arizalar (Consented Leads)</h1>
        <p className="text-xs text-muted-foreground">
          Faqat foydalanuvchi roziligi tasdiqlangan arizalar ko‘rsatiladi
        </p>
      </div>
      {leads.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">Hozircha arizalar yo‘q.</Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{lead.leadType}</Badge>
                  <Badge variant="success">Rozilik tasdiqlangan</Badge>
                </div>
                <p className="mt-1.5 font-bold text-foreground">{lead.applicantName}</p>
                <p className="text-xs text-muted-foreground">
                  Aloqa: {lead.contactValue} • Vaqt: {lead.preferredTime} •{" "}
                  {lead.courseTitle ?? lead.placeName}
                </p>
              </div>
              <Select
                aria-label="Lead holati"
                value={lead.status}
                onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                className="w-44"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="trial_booked">Trial booked</option>
                <option value="attended">Attended</option>
                <option value="converted">Converted</option>
                <option value="rejected">Rejected</option>
              </Select>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function PartnerAnalyticsClient({ data }: { data: PartnerDataPayload }) {
  const peakHours = [
    { hour: "09:00", visits: Math.max(1, data.checkIns.length) },
    { hour: "12:00", visits: Math.max(2, data.bookings.length) },
    { hour: "15:00", visits: Math.max(3, data.bookings.length + 1) },
    { hour: "18:00", visits: Math.max(4, data.checkIns.length + 2) },
    { hour: "20:00", visits: Math.max(1, data.kpis.activeVisitors) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="outline">DEMO ANALITIKA</Badge>
        <h1 className="mt-1 text-2xl font-extrabold text-foreground">Hamkor analitikasi</h1>
        <p className="text-xs text-muted-foreground">
          Tashriflar, band soatlar, takroriy tashriflar va kvotalardan foydalanish
        </p>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-foreground mb-4">Eng band soatlar (Peak Hours)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={peakHours}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="hour" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="visits" fill="#164E3B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function PartnerOffersClient({
  places,
  initialQuotas,
  initialOffers,
}: {
  places: Place[];
  initialQuotas: PartnerQuota[];
  initialOffers: PartnerOffer[];
}) {
  const { pushToast } = useApp();
  const [quotas, setQuotas] = useState(initialQuotas);
  const [placeId, setPlaceId] = useState(places[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [programTag, setProgramTag] = useState<PartnerQuota["programTag"]>("30_days_30_places");
  const [dailyQuota, setDailyQuota] = useState(3);
  const [timeWindow, setTimeWindow] = useState("10:00-18:00");
  const [newUsersOnly, setNewUsersOnly] = useState(false);

  const handleAddQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/partner/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_quota",
        placeId,
        title,
        programTag,
        dailyQuota,
        timeWindow,
        maxDurationMinutes: 180,
        newUsersOnly,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Kvota qo‘shilmadi", description: data.error, variant: "error" });
      return;
    }
    setQuotas((prev) => [data.quota, ...prev]);
    setTitle("");
    pushToast({ title: "Yangi kvota qo‘shildi!", variant: "success" });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-foreground">Takliflar va Kvotalar</h1>

      {places.length > 0 && (
        <Card className="p-5">
          <h2 className="text-base font-bold text-foreground mb-3">
            Yangi bepul kvota ajratish (30 kun — 30 maskan / Guest Pass)
          </h2>
          <form onSubmit={handleAddQuota} className="grid gap-3 sm:grid-cols-2">
            <Select value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Select
              value={programTag}
              onChange={(e) => setProgramTag(e.target.value as PartnerQuota["programTag"])}
            >
              <option value="30_days_30_places">30 kun — 30 maskan</option>
              <option value="university_guest">University Guest Pass</option>
              <option value="partner_offer">Hamkor maxsus kvotasi</option>
            </Select>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Kvota nomi (masalan: Kunlik 4 ta bepul stol)"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={1}
                value={dailyQuota}
                onChange={(e) => setDailyQuota(Number(e.target.value))}
                placeholder="Kunlik soni"
                required
              />
              <Input
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                placeholder="10:00-18:00"
                required
              />
            </div>
            <label className="flex items-center gap-2 text-xs sm:col-span-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newUsersOnly}
                onChange={(e) => setNewUsersOnly(e.target.checked)}
                className="h-4 w-4"
              />
              <span>Faqat yangi foydalanuvchilar uchun</span>
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm">
                Kvota yaratish
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {quotas.map((q) => (
          <Card key={q.id} className="p-5">
            <Badge variant="accent">{q.programTag}</Badge>
            <h2 className="mt-2 font-bold text-foreground">{q.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Kunlik kvota: {q.dailyQuota} • Bugun ishlatildi: {q.usedToday} • Vaqt: {q.timeWindow}
            </p>
          </Card>
        ))}
        {initialOffers.map((o) => (
          <Card key={o.id} className="p-5">
            <Badge>{o.badgeText}</Badge>
            <h2 className="mt-2 font-bold text-foreground">{o.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{o.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function PartnerCoursesClient({
  places,
  initialCourses,
}: {
  places: Place[];
  initialCourses: CourseItem[];
}) {
  const { pushToast } = useApp();
  const [courses, setCourses] = useState(initialCourses);
  const [placeId, setPlaceId] = useState(places[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [direction, setDirection] = useState("IELTS");
  const [durationText, setDurationText] = useState("3 oy");
  const [priceText, setPriceText] = useState("");
  const [hasTrial, setHasTrial] = useState(true);
  const [hasMock, setHasMock] = useState(false);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/partner/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_course",
        placeId,
        title,
        direction,
        durationText,
        priceUzs: priceText.trim() ? Number(priceText) : null,
        format: "offline",
        hasTrialLesson: hasTrial,
        hasMockExam: hasMock,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Kurs qo‘shilmadi", description: data.error, variant: "error" });
      return;
    }
    setCourses((prev) => [data.course, ...prev]);
    setTitle("");
    setPriceText("");
    pushToast({ title: "Yangi kurs qo‘shildi!", variant: "success" });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-foreground">Kurslar va Sinov darslari</h1>

      {places.length > 0 && (
        <Card className="p-5">
          <h2 className="text-base font-bold text-foreground mb-3">Yangi kurs qo‘shish</h2>
          <form onSubmit={handleAddCourse} className="grid gap-3 sm:grid-cols-2">
            <Select value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Input
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              placeholder="Yo‘nalish (IELTS, SAT, IT...)"
              required
            />
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Kurs nomi"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={durationText}
                onChange={(e) => setDurationText(e.target.value)}
                placeholder="3 oy"
                required
              />
              <Input
                type="number"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="Narx UZS (ixtiyoriy)"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs sm:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasTrial}
                  onChange={(e) => setHasTrial(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Sinov darsi mavjud</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasMock}
                  onChange={(e) => setHasMock(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Mock Exam mavjud</span>
              </label>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm">
                Kurs qo‘shish
              </Button>
            </div>
          </form>
        </Card>
      )}

      {courses.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">
          Ushbu tashkilotda hozircha kurslar biriktirilmagan.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge>{c.direction}</Badge>
                {c.hasTrialLesson && <Badge variant="success">Sinov darsi</Badge>}
              </div>
              <h2 className="mt-2 font-bold text-foreground">{c.title}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                {c.durationText} •{" "}
                {c.priceUzs !== null ? formatCurrencyUzs(c.priceUzs) : "Narx aniqlanmoqda"}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
