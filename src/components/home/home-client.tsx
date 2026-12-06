"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Wifi,
} from "lucide-react";
import { CategoryIcon } from "@/components/brand/category-icon";
import { PlaceCard } from "@/components/places/place-card";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";
import { haversineKm } from "@/lib/utils";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { PartnerOffer, PlaceCategoryId } from "@/types/domain";

interface HomeClientProps {
  initialPlaces: PlaceWithDistance[];
  initialOffers: PartnerOffer[];
  initialFavoriteIds: string[];
  waitlistCount: number;
}

const HOME_CATEGORIES: Array<{ id: PlaceCategoryId; slug: string; subtitle: string }> = [
  { id: "library", slug: "kutubxonalar", subtitle: "Davlat, jamoat va mahalla" },
  { id: "education_center", slug: "oquv-markazlari", subtitle: "IELTS, SAT, IT va fanlar" },
  { id: "university", slug: "universitetlar", subtitle: "OTM zallari va Guest Pass" },
  { id: "bookstore", slug: "kitob-dokonlari", subtitle: "Kitoblar va mutolaa burchagi" },
  { id: "coworking", slug: "kovorkinglar", subtitle: "Individual va guruh xonalari" },
  { id: "study_cafe", slug: "study-cafe", subtitle: "Noutbuk uchun tinch kafelar" },
];

export function HomeClient({
  initialPlaces,
  initialOffers,
  initialFavoriteIds,
  waitlistCount,
}: HomeClientProps) {
  const router = useRouter();
  const { t, pushToast } = useApp();

  const [query, setQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initialFavoriteIds);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [filters, setFilters] = useState({
    openNow: false,
    hasSeats: false,
    free: false,
    nearMe: false,
    wifi: false,
    studyPass: false,
  });

  const toggleFilter = (key: keyof typeof filters) => {
    if (key === "nearMe" && !filters.nearMe && !userCoords) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            pushToast({ title: "Yaqin atrofdagi maskanlar tartiblandi", variant: "success" });
          },
          () => {
            pushToast({ title: "Geolokatsiya ruxsati berilmadi" });
          }
        );
      }
    }
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleFavorite = async (placeId: string) => {
    const res = await fetch("/api/user/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_favorite", placeId }),
    });
    if (res.ok) {
      const data = await res.json();
      setFavoriteIds(data.favoriteIds);
    }
  };

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialPlaces
      .map((p) => ({
        ...p,
        distanceKm:
          userCoords && p.latitude !== null && p.longitude !== null
            ? Number(haversineKm(userCoords.lat, userCoords.lng, p.latitude, p.longitude).toFixed(2))
            : p.distanceKm,
      }))
      .filter((p) => {
        if (filters.openNow && !p.isOpenNow) return false;
        if (filters.hasSeats && p.effectiveOccupancy !== "empty" && p.effectiveOccupancy !== "moderate") {
          return false;
        }
        if (filters.free && p.freeOrPaid !== "free") return false;
        if (filters.wifi && p.wifiAvailability !== true) return false;
        if (filters.studyPass && !p.qrPassSupported) return false;
        if (q) {
          const hay = `${p.name} ${p.district} ${p.address} ${p.category} ${p.secondaryCategories.join(" ")} ${p.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    if (filters.nearMe && userCoords) {
      list.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }
    return list;
  }, [filters, initialPlaces, query, userCoords]);

  const availableToday = filteredPlaces.filter(
    (p) => p.effectiveOccupancy === "empty" || p.effectiveOccupancy === "moderate"
  );
  const freePlaces = filteredPlaces.filter((p) => p.freeOrPaid === "free");

  return (
    <div className="space-y-12">
      {/* Hero & Universal Search */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/60 via-background to-background pt-8 pb-10 sm:pt-12 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-semibold text-primary">
              <MapPin className="h-3.5 w-3.5" />
              <span>Toshkentning barcha 12 tumanida • Demo ekotizim</span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {t.heroTitle}
            </h1>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Universal Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
              }
            }}
            className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center max-w-3xl"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="h-13 rounded-2xl pl-11 pr-4 text-base shadow-sm"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="lg" className="h-13 rounded-2xl px-6 flex-1 sm:flex-none">
                Qidirish
              </Button>
              <Link
                href="/map"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <Compass className="h-4 w-4 text-primary" />
                <span>Xarita</span>
              </Link>
            </div>
          </form>

          {/* Quick Filters */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(
              [
                { key: "openNow", label: t.quickFilters.openNow },
                { key: "hasSeats", label: t.quickFilters.hasSeats },
                { key: "free", label: t.quickFilters.free },
                { key: "nearMe", label: t.quickFilters.nearMe },
                { key: "wifi", label: t.quickFilters.wifi, icon: <Wifi className="h-3.5 w-3.5" /> },
                { key: "studyPass", label: t.quickFilters.studyPass, icon: <Ticket className="h-3.5 w-3.5" /> },
              ] as const
            ).map((chip) => {
              const active = filters[chip.key];
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => toggleFilter(chip.key)}
                  aria-pressed={active}
                  className={
                    active
                      ? "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm cursor-pointer"
                      : "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                  }
                >
                  {"icon" in chip ? chip.icon : null}
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 Main Categories Grid */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Asosiy kategoriyalar
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ehtiyojingizga mos bilim maskanini tanlang
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Barchasi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {HOME_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="surface-card flex flex-col justify-between rounded-2xl p-4 transition-all hover:border-primary/40 hover:-translate-y-0.5"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary">
                <CategoryIcon category={cat.id} className="h-6 w-6" />
              </div>
              <div className="mt-4">
                <h3 className="text-sm font-bold text-foreground">{t.categories[cat.id]}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Section 1: Available Today / Filtered */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t.sections.availableToday}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Hamkorlar va foydalanuvchilar tasdiqlagan dolzarb bandlik holati (Demo ma’lumotlar)
            </p>
          </div>
          <Link
            href="/map"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Xaritada ochish <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {availableToday.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="Mos maskan topilmadi"
              description="Tanlangan filtrlar bo‘yicha hozircha bo‘sh maskan chiqmadi. Filtrlarni yumshatib ko‘ring."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilters({
                      openNow: false,
                      hasSeats: false,
                      free: false,
                      nearMe: false,
                      wifi: false,
                      studyPass: false,
                    });
                  }}
                >
                  Filtrlarni tozalash
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableToday.slice(0, 6).map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                isFavorited={favoriteIds.includes(place.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Featured Section 2: Free Places */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t.sections.freePlaces}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Abituriyent va talabalar uchun bepul o‘qish zallari va kutubxonalar
            </p>
          </div>
          <Link
            href="/explore?free=true"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Barchasi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {freePlaces.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="Bepul maskan topilmadi"
              description="Joriy qidiruv bo‘yicha bepul o‘quv maskani chiqmadi."
            />
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {freePlaces.slice(0, 3).map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                isFavorited={favoriteIds.includes(place.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Featured Section 3: Partner Offers & 30 Days - 30 Places */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="surface-card rounded-3xl bg-gradient-to-br from-secondary/70 via-card to-card p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <Badge variant="accent">
                <Sparkles className="h-3.5 w-3.5" /> 30 kun — 30 maskan
              </Badge>
              <h2 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
                {t.sections.partnerOffers}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Hamkor kovorkinglar, universitetlar va kitob do‘konlari ajratgan cheklangan bepul
                kvotalar hamda Study Pass chegirmalaridan foydalaning.
              </p>
            </div>
            <Link
              href="/offers"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-95 shrink-0"
            >
              Kvotalar taqvimini ko‘rish <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {initialOffers.map((offer) => (
              <Card key={offer.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">{offer.badgeText}</Badge>
                    <span className="text-[11px] text-muted-foreground">DEMO</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-foreground">{offer.title}</h3>
                  <p className="mt-1 text-xs font-medium text-primary">{offer.placeName}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{offer.description}</p>
                </div>
                <Link
                  href="/offers"
                  className="mt-4 inline-flex min-h-10 items-center text-xs font-semibold text-primary hover:underline"
                >
                  Taklifdan foydalanish →
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Startup Problem / Solution / How It Works / Waitlist & Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 space-y-8">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Muammo</p>
            <h3 className="mt-2 text-lg font-bold text-foreground">
              Bo‘sh joy va ishonchli ma’lumot yetishmovchiligi
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Talaba kutubxonaga borguncha o‘rin bor-yo‘qligini bilmaydi, o‘quv markazlari esa
              maqsadli auditoriyani qimmat marketing bilan qidiradi.
            </p>
          </Card>
          <Card>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Yechim</p>
            <h3 className="mt-2 text-lg font-bold text-foreground">
              Topishdan haqiqiy kirishgacha raqamli zanjir
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Yagona xarita, tasdiqlangan bandlik vaqti, atomar bron va bitta QR Study Pass orqali
              kirish hamda tahlil.
            </p>
          </Card>
          <Card>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Qanday ishlaydi
            </p>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 1. Maskan va bo‘sh joyni toping
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 2. Vaqtni bron qilib QR Pass oling
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 3. Kirishda QR Check-in qiling
              </li>
            </ul>
          </Card>
        </div>

        {/* Waitlist & Partner CTA Strip */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-primary/25 bg-primary text-primary-foreground p-6 sm:p-8">
            <Badge className="bg-primary-foreground/15 text-primary-foreground border-none">
              Haqiqiy Waitlist: {waitlistCount} ta ro‘yxatdan o‘tgan
            </Badge>
            <h2 className="mt-3 text-2xl font-bold">
              {t.actions.joinWaitlist}
            </h2>
            <p className="mt-2 text-sm text-primary-foreground/90">
              Toshkentda ishga tushirilayotgan yangi hamkor maskanlar va bepul Study Pass kvotalaridan
              birinchilardan bo‘lib xabardor bo‘ling.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/waitlist"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary-foreground px-5 text-sm font-bold text-primary hover:opacity-95"
              >
                Waitlistga yozilish
              </Link>
              <Link
                href="/demo"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-primary-foreground/30 px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-foreground/10"
              >
                Interaktiv Demo Tur
              </Link>
            </div>
          </Card>

          <Card className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <Badge variant="outline">B2B Hamkorlik</Badge>
              <h2 className="mt-3 text-2xl font-bold text-foreground">
                Kutubxona, universitet yoki o‘quv markazi boshqarasizmi?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Bo‘sh o‘rinlaringizni to‘ldiring, abituriyent arizalarini rozilik asosida qabul qiling
                va QR Study Pass orqali tashriflarni o‘lchang.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/partners/join"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                {t.actions.becomePartner}
              </Link>
              <Link
                href="/investor"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <ShieldCheck className="h-4 w-4 mr-1.5 text-primary" /> Investor Dashboard
              </Link>
            </div>
          </Card>
        </div>

        {/* Concise FAQ */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-foreground">Ko‘p beriladigan savollar (FAQ)</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3 text-sm">
            <div>
              <p className="font-semibold text-foreground">ILMJOY Study Pass bepulmi?</p>
              <p className="mt-1 text-muted-foreground">
                Platformadan qidirish va davlat/jamoat kutubxonalariga kirish bepul. Kovorking va
                xususiy markazlar esa o‘z tariflari yoki 30 kunlik bepul kvotalarini belgilaydi.
              </p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Bandlik ma’lumoti qanchalik ishonchli?</p>
              <p className="mt-1 text-muted-foreground">
                Har bir holatda manba (Hamkor yoki Jamoatchilik) va oxirgi yangilanish vaqti
                ko‘rsatiladi. 60 daqiqadan oshgan status eskirgan deb belgilanadi.
              </p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Demo rejim nimani ko‘rsatadi?</p>
              <p className="mt-1 text-muted-foreground">
                Demo rejimda 28 ta namuna maskan orqali Bron → QR Pass → Hamkor Check-in →
                Investor tahlili zanjirini sinab ko‘rish mumkin.
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
