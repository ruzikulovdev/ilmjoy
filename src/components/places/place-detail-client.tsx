"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AirVent,
  BookOpen,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Heart,
  Laptop,
  MapPin,
  Phone,
  Plug,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Ticket,
  Users,
  VolumeX,
  Wifi,
} from "lucide-react";
import { CategoryIcon } from "@/components/brand/category-icon";
import { StudyPassCard } from "@/components/pass/study-pass-card";
import { OccupancyBadge } from "@/components/places/occupancy-badge";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { formatCurrencyUzs, getTashkentNowParts, sanitizeExternalUrl } from "@/lib/utils";
import type { PlaceFullDetail } from "@/lib/store/platform-store";
import type { StudyPass } from "@/types/domain";

interface PlaceDetailClientProps {
  detail: PlaceFullDetail;
  initiallyFavorited: boolean;
}

const DAY_LABELS: Record<string, string> = {
  mon: "Dushanba",
  tue: "Seshanba",
  wed: "Chorshanba",
  thu: "Payshanba",
  fri: "Juma",
  sat: "Shanba",
  sun: "Yakshanba",
};

export function PlaceDetailClient({ detail, initiallyFavorited }: PlaceDetailClientProps) {
  const router = useRouter();
  const { t, actor, pushToast, triggerHaptic } = useApp();
  const { place, spaces, quotas, offers, courses, books, reviews } = detail;

  const [favorited, setFavorited] = useState(initiallyFavorited);
  const [liveOccupancy, setLiveOccupancy] = useState(place.effectiveOccupancy);
  const [liveFreshness, setLiveFreshness] = useState(place.freshnessLabel);
  const [communitySource, setCommunitySource] = useState(place.communityOccupancyStatus);

  // Booking state
  const todayTashkent = getTashkentNowParts().dateStr;
  const [selectedSpaceId, setSelectedSpaceId] = useState(spaces[0]?.id ?? "");
  const [selectedQuotaId, setSelectedQuotaId] = useState<string>("");
  const [bookingDate, setBookingDate] = useState(todayTashkent);
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [createdPass, setCreatedPass] = useState<StudyPass | null>(null);

  // Lead / Trial / Guest Pass state
  const [leadName, setLeadName] = useState(actor.displayName);
  const [leadContact, setLeadContact] = useState("");
  const [leadCourseId, setLeadCourseId] = useState(courses[0]?.id ?? "");
  const [leadTime, setLeadTime] = useState("16:00–18:00");
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadIsMinor, setLeadIsMinor] = useState(false);
  const [leadGuardianConsent, setLeadGuardianConsent] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [quietRating, setQuietRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [localReviews, setLocalReviews] = useState(reviews);

  // Bookstore inquiry state
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthorOrIsbn, setBookAuthorOrIsbn] = useState("");
  const [bookContact, setBookContact] = useState("");
  const [bookConsent, setBookConsent] = useState(false);
  const [bookSent, setBookSent] = useState(false);

  const isPartnerBookable = place.partnerStatus !== "none" && place.bookingSupported;
  const safeWebsite = sanitizeExternalUrl(place.website);

  const handleFavorite = async () => {
    const res = await fetch("/api/user/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_favorite", placeId: place.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setFavorited(data.favorited);
      triggerHaptic("light");
    }
  };

  const handleCommunityReport = async (status: "empty" | "moderate" | "full") => {
    const res = await fetch("/api/occupancy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "community", placeId: place.id, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Xatolik", description: data.error, variant: "error" });
      return;
    }
    setCommunitySource(status);
    if (place.occupancySource !== "partner") {
      setLiveOccupancy(status);
      setLiveFreshness("Yangi (0 daq oldin)");
    }
    pushToast({
      title: "Jamoatchilik xabari qabul qilindi",
      description: "Hamkor tasdiqlagan ma’lumotdan alohida saqlandi.",
      variant: "success",
    });
  };

  const handleBookSeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPartnerBookable) return;
    setBookingLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placeId: place.id,
          spaceId: selectedSpaceId,
          date: bookingDate,
          startTime,
          endTime,
          quotaId: selectedQuotaId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ title: "Bron qilinmadi", description: data.error, variant: "error" });
        return;
      }
      setCreatedPass(data.pass);
      triggerHaptic("success");
      pushToast({
        title: "Joy bron qilindi va Study Pass yaratildi!",
        description: `Pass kodi: ${data.pass.passCode}`,
        variant: "success",
      });
      router.refresh();
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitLead = async (
    e: React.FormEvent,
    leadType: "course_inquiry" | "trial_lesson" | "mock_exam" | "university_guest_pass"
  ) => {
    e.preventDefault();
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        placeId: place.id,
        courseId: leadCourseId || null,
        applicantName: leadName,
        contactValue: leadContact,
        preferredTime: leadTime,
        leadType,
        consentGranted: leadConsent,
        isMinor: leadIsMinor,
        guardianConsentGranted: leadGuardianConsent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Ariza yuborilmadi", description: data.error, variant: "error" });
      return;
    }
    setLeadSubmitted(true);
    pushToast({ title: "Arizangiz hamkorga yuborildi", variant: "success" });
  };

  const handleBookRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/bookstores/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        placeId: place.id,
        bookTitle,
        authorOrIsbn: bookAuthorOrIsbn,
        requesterName: actor.displayName,
        requesterContact: bookContact,
        consentGranted: bookConsent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "So‘rov yuborilmadi", description: data.error, variant: "error" });
      return;
    }
    setBookSent(true);
    pushToast({ title: "Kitob mavjudligi so‘rovi yuborildi", variant: "success" });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/user/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit_review",
        placeId: place.id,
        rating: reviewRating,
        quietnessRating: quietRating,
        comment: reviewComment,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Izoh saqlanmadi", description: data.error, variant: "error" });
      return;
    }
    setLocalReviews((prev) => [data.review, ...prev]);
    setReviewComment("");
    pushToast({ title: "Izohingiz qo‘shildi", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb & Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Link href="/" className="hover:text-foreground">
            Asosiy
          </Link>
          <span>/</span>
          <Link href="/explore" className="hover:text-foreground">
            Katalog
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-52">{place.name}</span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleFavorite}>
          <Heart className={favorited ? "h-4 w-4 fill-red-500 text-red-500" : "h-4 w-4"} />
          <span>{favorited ? t.actions.removeFavorite : t.actions.addToFavorites}</span>
        </Button>
      </div>

      {/* Main Overview Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary">
                <CategoryIcon category={place.category} className="h-8 w-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{t.categories[place.category]}</Badge>
                  {place.isDemo && <Badge variant="outline">DEMO MASKAN</Badge>}
                  {place.verificationStatus === "active_partner" ? (
                    <Badge variant="success">
                      <ShieldCheck className="h-3.5 w-3.5" /> Faol Hamkor
                    </Badge>
                  ) : place.verificationStatus === "verified" ? (
                    <Badge variant="success">Tasdiqlangan</Badge>
                  ) : (
                    <Badge variant="neutral">Ro‘yxatda (Hamkor emas)</Badge>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {place.name}
                </h1>
                {place.branchName && (
                  <p className="text-sm font-medium text-primary">{place.branchName}</p>
                )}
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {place.city}, {place.district} — {place.address}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">
                  Joriy bandlik holati
                </p>
                <OccupancyBadge
                  status={liveOccupancy}
                  source={place.occupancySource}
                  freshnessLabel={liveFreshness}
                  showSource
                />
                {communitySource && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Jamoatchilik xabari: <strong>{t.occupancy[communitySource]}</strong> (
                    {place.communityReportsCount} ta hisobot — hamkor tasdig‘idan alohida)
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Tasdiqlangan o‘rinlar</p>
                <p className="text-lg font-bold text-foreground">
                  {place.capacityVerified && place.availableSeats !== null
                    ? `${place.availableSeats} / ${place.totalCapacity ?? "?"} bo‘sh`
                    : "Noma’lum"}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-foreground/90">
              {place.description}
            </p>

            {/* Quick Facts Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 text-sm">
              <div className="rounded-xl border border-border p-3">
                <p className="text-xs text-muted-foreground">Holat</p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {place.isOpenNow ? "Hozir ochiq" : "Hozir yopiq"}
                </p>
              </div>
              <div className="rounded-xl border border-border p-3">
                <p className="text-xs text-muted-foreground">Kirish narxi</p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {place.freeOrPaid === "free"
                    ? "Bepul"
                    : place.price
                      ? formatCurrencyUzs(place.price)
                      : "Pullik (aniqlanmoqda)"}
                </p>
              </div>
              <div className="rounded-xl border border-border p-3 col-span-2 sm:col-span-1">
                <p className="text-xs text-muted-foreground">Kirish tartibi</p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {place.membershipRequirement || (place.publicAccess ? "Ochiq kirish" : "Ruxsatnoma")}
                </p>
              </div>
            </div>

            {/* Active Partner Offers */}
            {offers.length > 0 && (
              <div className="mt-5 space-y-2">
                <h2 className="text-sm font-bold text-foreground">Faol hamkor takliflari</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {offers.map((off) => (
                    <div
                      key={off.id}
                      className="rounded-xl border border-accent/40 bg-accent/10 p-3 text-xs"
                    >
                      <Badge variant="accent" className="mb-1.5">
                        {off.badgeText}
                      </Badge>
                      <p className="font-bold text-foreground">{off.title}</p>
                      <p className="mt-0.5 text-muted-foreground">{off.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            <div className="mt-5">
              <h2 className="text-sm font-bold text-foreground">Qulayliklar va sharoitlar</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {place.wifiAvailability && (
                  <Badge variant="outline">
                    <Wifi className="h-3.5 w-3.5 text-primary" /> Wi-Fi
                  </Badge>
                )}
                {place.powerOutlets && (
                  <Badge variant="outline">
                    <Plug className="h-3.5 w-3.5 text-primary" /> Rozetkalar
                  </Badge>
                )}
                {place.quietZone && (
                  <Badge variant="outline">
                    <VolumeX className="h-3.5 w-3.5 text-primary" /> Tinch zona
                  </Badge>
                )}
                {place.laptopFriendly && (
                  <Badge variant="outline">
                    <Laptop className="h-3.5 w-3.5 text-primary" /> Noutbuk ruxsat etilgan
                  </Badge>
                )}
                {place.airConditioning && (
                  <Badge variant="outline">
                    <AirVent className="h-3.5 w-3.5 text-primary" /> Konditsioner
                  </Badge>
                )}
                {place.groupRooms && (
                  <Badge variant="outline">
                    <Users className="h-3.5 w-3.5 text-primary" /> Guruh xonalari
                  </Badge>
                )}
                {place.parking && (
                  <Badge variant="outline">
                    <Car className="h-3.5 w-3.5 text-primary" /> Avtoturargoh
                  </Badge>
                )}
                {place.qrPassSupported && (
                  <Badge variant="accent">
                    <Ticket className="h-3.5 w-3.5" /> Study Pass qo‘llab-quvvatlanadi
                  </Badge>
                )}
              </div>
            </div>

            {/* Services (multi-service support without duplicating place) */}
            {place.services.length > 0 && (
              <div className="mt-5">
                <h2 className="text-sm font-bold text-foreground">Mavjud xizmatlar</h2>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {place.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-foreground">{srv.name}</p>
                        <p className="text-xs text-muted-foreground">{srv.category}</p>
                      </div>
                      <span className="text-xs font-semibold text-primary">
                        {srv.isFree ? "Bepul" : formatCurrencyUzs(srv.priceUzs)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Community Occupancy Reporting */}
            <div className="mt-5 rounded-2xl border border-border bg-muted/40 p-4">
              <p className="text-xs font-bold text-foreground">
                Hozir shu yerdamisiz? Bandlikni tasdiqlang
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Jamoatchilik xabarlari spamga qarshi cheklov bilan saqlanadi va hamkor tasdig‘idan
                alohida ko‘rsatiladi.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCommunityReport("empty")}
                >
                  Bo‘sh joy bor
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCommunityReport("moderate")}
                >
                  O‘rtacha band
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCommunityReport("full")}
                >
                  Joy yo‘q
                </Button>
              </div>
            </div>
          </Card>

          {/* Opening Hours & Contact */}
          <Card className="p-5 sm:p-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" /> Ish vaqti (Asia/Tashkent)
                </h2>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {place.openingHours.map((slot) => (
                    <li key={slot.day} className="flex justify-between">
                      <span className="text-muted-foreground">{DAY_LABELS[slot.day]}</span>
                      <span className="font-semibold text-foreground">
                        {slot.closed ? "Dam olish" : `${slot.open} – ${slot.close}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-bold text-foreground">Aloqa va yo‘nalish</h2>
                {place.phone && (
                  <p className="flex items-center gap-2 text-sm text-foreground">
                    <Phone className="h-4 w-4 text-primary" /> {place.phone}
                  </p>
                )}
                {place.telegram && (
                  <p className="flex items-center gap-2 text-sm text-foreground">
                    <Send className="h-4 w-4 text-primary" /> {place.telegram}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {place.latitude !== null && place.longitude !== null && (
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=16/${place.latitude}/${place.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      {t.actions.getDirections} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      Rasmiy sayt <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Courses / Bookstore Books if present */}
          {courses.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" /> Kurslar, Sinov Darslari va Mock Exam
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {courses.map((course) => (
                  <div key={course.id} className="rounded-xl border border-border p-4">
                    <div className="flex items-center justify-between">
                      <Badge>{course.direction}</Badge>
                      <span className="text-xs text-muted-foreground">{course.format}</span>
                    </div>
                    <h3 className="mt-2 font-bold text-foreground">{course.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {course.durationText} • {course.branchName}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-primary">
                      {course.priceVerified && course.priceUzs
                        ? `${formatCurrencyUzs(course.priceUzs)} / oy`
                        : "Narx markaz orqali aniqlanadi"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {course.hasTrialLesson && <Badge variant="success">Sinov darsi bor</Badge>}
                      {course.hasMockExam && (
                        <Badge variant="accent">Mock Exam: {course.nextMockExamDate}</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {books.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" /> Do‘kon katalogidan namunalar
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {books.map((bk) => (
                  <div key={bk.id} className="rounded-xl border border-border p-3.5">
                    <p className="text-sm font-bold text-foreground">{bk.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {bk.author} • {bk.language}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary">
                        {formatCurrencyUzs(bk.priceUzs)}
                      </span>
                      <Badge variant={bk.availabilityStatus === "in_stock" ? "success" : "warning"}>
                        {bk.availabilityStatus === "in_stock" ? "Sotuvda bor" : "Cheklangan"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Reviews */}
          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Izohlar va tinchlik bahosi ({localReviews.length})
            </h2>
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3 rounded-xl border border-border p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Umumiy baho</label>
                  <Select
                    value={String(reviewRating)}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Tinchlik darajasi</label>
                  <Select
                    value={String(quietRating)}
                    onChange={(e) => setQuietRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <Textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Maskan muhiti, rozetka va internet sifati haqida izoh qoldiring..."
                required
              />
              <Button type="submit" size="sm">
                Izoh qoldirish
              </Button>
            </form>

            <div className="mt-4 space-y-3">
              {localReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-border p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{rev.userName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                      <Star className="h-3.5 w-3.5 fill-current" /> {rev.rating}/5 (Tinchlik: {rev.quietnessRating}/5)
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{rev.comment}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Booking + Study Pass + Lead Forms */}
        <div className="space-y-6">
          <Card className="p-5 sm:p-6 border-primary/25">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              {place.category === "university"
                ? "Campus Guest Pass & Bron"
                : t.actions.bookSeat}
            </h2>

            {!isPartnerBookable ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-border bg-muted/60 p-4 text-sm">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-warning" /> Hamkorlik ulanmagan
                </p>
                <p className="text-xs text-muted-foreground">
                  Ushbu maskan hozircha ILMJOY bilan tasdiqlangan hamkorlik shartnomasiga ega emas.
                  Shu sabab onlayn bron va QR Study Pass faol emas. Manzilga borish uchun yo‘nalish
                  tugmasidan foydalaning.
                </p>
                {place.latitude !== null && place.longitude !== null && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=16/${place.latitude}/${place.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-95"
                  >
                    {t.actions.getDirections} <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <div>
                  <Link
                    href="/partners/join"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Siz ushbu maskan vakilimisiz? Hamkor bo‘lish →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookSeat} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    O‘rin yoki xizmatni tanlang
                  </label>
                  <Select
                    value={selectedSpaceId}
                    onChange={(e) => setSelectedSpaceId(e.target.value)}
                    required
                  >
                    {spaces.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name} ({sp.isFree ? "Bepul" : formatCurrencyUzs(sp.pricePerHourUzs)})
                      </option>
                    ))}
                  </Select>
                </div>

                {quotas.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      30 kun — 30 maskan / Bepul kvota (ixtiyoriy)
                    </label>
                    <Select
                      value={selectedQuotaId}
                      onChange={(e) => setSelectedQuotaId(e.target.value)}
                    >
                      <option value="">Oddiy bron</option>
                      {quotas.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.title} ({Math.max(0, q.dailyQuota - q.usedToday)} qoldi)
                        </option>
                      ))}
                    </Select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Sana (Asia/Tashkent)
                  </label>
                  <Input
                    type="date"
                    value={bookingDate}
                    min={todayTashkent}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Boshlanish
                    </label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Tugash
                    </label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-secondary/70 p-3 text-xs text-secondary-foreground">
                  <p className="font-semibold">Kirish qoidalari:</p>
                  <p className="mt-1">
                    {place.accessRules[0]?.description ||
                      place.membershipRequirement ||
                      "Kirishda QR Study Pass ni ko‘rsating."}
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={bookingLoading}>
                  {bookingLoading ? "Saqlanmoqda..." : "Bronni tasdiqlash va QR Pass olish"}
                </Button>
              </form>
            )}
          </Card>

          {createdPass && (
            <div className="space-y-3">
              <StudyPassCard pass={createdPass} />
              <div className="flex gap-2">
                <Link
                  href="/passes"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Barcha Passlarim
                </Link>
                <Link
                  href="/partner/scanner"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-secondary px-4 text-xs font-semibold text-secondary-foreground"
                >
                  Hamkor QR Scannerda sinash →
                </Link>
              </div>
            </div>
          )}

          {/* Education Center Lead / University Guest Pass Form */}
          {(place.category === "education_center" || place.category === "university") &&
            place.organizationId && (
              <Card className="p-5 sm:p-6">
                <h2 className="text-base font-bold text-foreground">
                  {place.category === "university"
                    ? "Campus Guest Pass / Abituriyent arizasi"
                    : "Sinov darsi yoki kursga ariza"}
                </h2>
                {leadSubmitted ? (
                  <div className="mt-3 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
                    <p className="font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" /> Arizangiz rozilik asosida hamkorga uzatildi.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) =>
                      handleSubmitLead(
                        e,
                        place.category === "university"
                          ? "university_guest_pass"
                          : "trial_lesson"
                      )
                    }
                    className="mt-3 space-y-3"
                  >
                    <Input
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Ismingiz"
                      required
                    />
                    <Input
                      value={leadContact}
                      onChange={(e) => setLeadContact(e.target.value)}
                      placeholder="Telefon (+998...) yoki @telegram"
                      required
                    />
                    {courses.length > 0 && (
                      <Select
                        value={leadCourseId}
                        onChange={(e) => setLeadCourseId(e.target.value)}
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </Select>
                    )}
                    <Input
                      value={leadTime}
                      onChange={(e) => setLeadTime(e.target.value)}
                      placeholder="Qulay vaqt (masalan 16:00)"
                      required
                    />
                    <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={leadIsMinor}
                        onChange={(e) => setLeadIsMinor(e.target.checked)}
                        className="mt-0.5 h-4 w-4"
                      />
                      <span>Arizachi 18 yoshga to‘lmagan (voyaga yetmagan)</span>
                    </label>
                    {leadIsMinor && (
                      <label className="flex items-start gap-2 text-xs text-foreground font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={leadGuardianConsent}
                          onChange={(e) => setLeadGuardianConsent(e.target.checked)}
                          className="mt-0.5 h-4 w-4"
                          required
                        />
                        <span>Ota-ona yoki qonuniy vakil roziligi mavjud</span>
                      </label>
                    )}
                    <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={leadConsent}
                        onChange={(e) => setLeadConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4"
                        required
                      />
                      <span>
                        Shaxsiy aloqa ma’lumotlarimni ushbu hamkorga uzatishga roziman
                      </span>
                    </label>
                    <Button type="submit" variant="secondary" className="w-full">
                      Ariza yuborish
                    </Button>
                  </form>
                )}
              </Card>
            )}

          {place.category === "bookstore" && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" /> {t.actions.contactBookstore}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Qidirayotgan kitobingiz ushbu do‘konda bor-yo‘qligini tekshirtiring.
              </p>
              {bookSent ? (
                <div className="mt-3 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
                  <p className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Kitob so‘rovingiz do‘konga yuborildi.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookRequestSubmit} className="mt-3 space-y-3">
                  <Input
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="Kitob nomi"
                    required
                  />
                  <Input
                    value={bookAuthorOrIsbn}
                    onChange={(e) => setBookAuthorOrIsbn(e.target.value)}
                    placeholder="Muallif yoki ISBN (ixtiyoriy)"
                  />
                  <Input
                    value={bookContact}
                    onChange={(e) => setBookContact(e.target.value)}
                    placeholder="Telefon (+998...) yoki @telegram"
                    required
                  />
                  <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookConsent}
                      onChange={(e) => setBookConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4"
                      required
                    />
                    <span>Aloqa ma’lumotlarimni do‘konga uzatishga roziman</span>
                  </label>
                  <Button type="submit" variant="secondary" className="w-full">
                    Kitob mavjudligini so‘rash
                  </Button>
                </form>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
