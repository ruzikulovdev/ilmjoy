import React from "react";
import Link from "next/link";
import { Calendar, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { listPlaces, listProgramAndCatalogResources } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const [places, resources] = await Promise.all([
    listPlaces(),
    listProgramAndCatalogResources(),
  ]);

  const thirtyDayQuotas = resources.quotas.filter((q) => q.programTag === "30_days_30_places");
  const calendarDates = Array.from(
    new Set(thirtyDayQuotas.flatMap((q) => q.availableDates))
  ).slice(0, 14);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8">
      <div className="surface-card rounded-3xl bg-gradient-to-br from-secondary/80 via-card to-card p-6 sm:p-8">
        <Badge variant="accent">
          <Sparkles className="h-3.5 w-3.5" /> Viral Growth Mexanizmi
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          30 kun — 30 maskan dasturi
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Hamkor kovorkinglar, kutubxonalar va markazlar foydalanilmayotgan o‘rinlaridan kunlik
          bepul kvota ajratadi. Bu dastur kafolatlangan obuna emas — faqat hamkorlar tasdiqlagan
          real kvotalar asosida ishlaydi.
        </p>
      </div>

      {/* Calendar Strip */}
      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" /> Yaqin 14 kunlik kvota taqvimi (Asia/Tashkent)
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {calendarDates.map((d) => {
            const countForDay = thirtyDayQuotas
              .filter((q) => q.availableDates.includes(d))
              .reduce((sum, q) => sum + Math.max(0, q.dailyQuota - q.usedToday), 0);
            return (
              <div
                key={d}
                className="rounded-xl border border-border bg-background/70 p-3 text-center"
              >
                <p className="text-xs font-bold text-foreground">{d}</p>
                <p className="mt-1 text-xs font-semibold text-primary">
                  {countForDay} ta kvota
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Active Partner Quotas */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">
          Tasdiqlangan hamkor kvotalari ({thirtyDayQuotas.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {thirtyDayQuotas.map((q) => {
            const place = places.find((p) => p.id === q.placeId);
            const remaining = Math.max(0, q.dailyQuota - q.usedToday);
            return (
              <Card key={q.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">
                      <ShieldCheck className="h-3.5 w-3.5" /> Tasdiqlangan kvota
                    </Badge>
                    <span className="text-xs font-bold text-primary">
                      Bugun qoldi: {remaining} / {q.dailyQuota}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-foreground">{q.placeName}</h3>
                  <p className="mt-1 text-sm font-medium text-foreground/90">{q.title}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>
                      <dt>Vaqt oralig‘i</dt>
                      <dd className="font-semibold text-foreground">{q.timeWindow}</dd>
                    </div>
                    <div>
                      <dt>Maksimal davomiylik</dt>
                      <dd className="font-semibold text-foreground">{q.maxDurationMinutes} daqiqa</dd>
                    </div>
                    <div>
                      <dt>Foydalanuvchi limiti</dt>
                      <dd className="font-semibold text-foreground">
                        {q.perUserLimit} marta {q.newUsersOnly ? "(Faqat yangi)" : ""}
                      </dd>
                    </div>
                    <div>
                      <dt>Bekor qilish qoidasi</dt>
                      <dd className="font-semibold text-foreground">{q.cancellationRule}</dd>
                    </div>
                  </dl>
                </div>

                {place && (
                  <Link
                    href={`/places/${place.slug}`}
                    className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  >
                    <Ticket className="h-4 w-4" /> Kvota bilan bron qilish
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Partner Discounts & Offers */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">
          Hamkorlardan maxsus takliflar ({resources.offers.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {resources.offers.map((offer) => {
            const place = places.find((p) => p.id === offer.placeId);
            return (
              <Card key={offer.id} className="p-5 flex flex-col justify-between">
                <div>
                  <Badge variant="accent">{offer.badgeText}</Badge>
                  <h3 className="mt-3 text-base font-bold text-foreground">{offer.title}</h3>
                  <p className="mt-1 text-xs font-medium text-primary">{offer.placeName}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{offer.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Amal qilish muddati: {offer.validUntil}
                  </p>
                </div>
                {place && (
                  <Link
                    href={`/places/${place.slug}`}
                    className="mt-4 inline-flex min-h-10 items-center text-xs font-semibold text-primary hover:underline"
                  >
                    Maskanga o‘tish →
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
