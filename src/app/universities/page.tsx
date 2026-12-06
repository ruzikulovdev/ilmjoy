import React from "react";
import Link from "next/link";
import { GraduationCap, ShieldAlert, ShieldCheck } from "lucide-react";
import { PlaceCard } from "@/components/places/place-card";
import { Badge, Card } from "@/components/ui/primitives";
import { listPlaces, listProgramAndCatalogResources } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function UniversitiesPage() {
  const [places, resources] = await Promise.all([
    listPlaces({ category: "university" }),
    listProgramAndCatalogResources(),
  ]);

  const uniQuotas = resources.quotas.filter((q) => q.programTag === "university_guest");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8">
      <div>
        <Badge>University Guest Pass</Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Universitet kutubxonalari va Campus Guest Pass
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hamkor OTM kutubxonalarida mehmon sifatida dars qilish, Campus Tour va Open Day uchun
          tasdiqlangan ruxsatnoma oling.
        </p>
      </div>

      {/* Step-by-step flow */}
      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" /> Guest Pass olish jarayoni
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          {[
            "1. Universitetni tanlash",
            "2. Guest Pass mavjudligini ko‘rish",
            "3. Kirish talablarini o‘qish",
            "4. Ro‘yxatdan o‘tish",
            "5. Tasdiqlash",
            "6. QR Pass olish",
          ].map((step) => (
            <div
              key={step}
              className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5 font-semibold text-foreground"
            >
              {step}
            </div>
          ))}
        </div>
      </Card>

      {/* Active Guest Pass Quotas */}
      <div className="grid gap-4 md:grid-cols-2">
        {uniQuotas.map((q) => {
          const place = places.find((p) => p.id === q.placeId);
          return (
            <Card key={q.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success">
                    <ShieldCheck className="h-3.5 w-3.5" /> Guest Pass faol
                  </Badge>
                  <span className="text-xs font-semibold text-primary">
                    Bugun: {Math.max(0, q.dailyQuota - q.usedToday)} / {q.dailyQuota} o‘rin
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-foreground">{q.placeName}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{q.title}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Vaqt: {q.timeWindow} • Talablar: {q.specialRequirements || "Pasport / ID"}
                </p>
              </div>
              {place && (
                <Link
                  href={`/places/${place.slug}`}
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Guest Pass rasmiylashtirish →
                </Link>
              )}
            </Card>
          );
        })}
      </div>

      {/* Warning about non-partner universities */}
      <div className="rounded-2xl border border-border bg-muted/60 p-4 text-xs text-muted-foreground flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 text-warning shrink-0 mt-0.5" />
        <span>
          Diqqat: Universitet ruxsati va faol hamkorlik kelishuvi bo‘lmasa, tashqi
          foydalanuvchilar uchun Campus Guest Pass berilmaydi. Bunday OTMlarda bron tugmasi
          o‘chirilgan bo‘ladi.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}
      </div>
    </div>
  );
}
