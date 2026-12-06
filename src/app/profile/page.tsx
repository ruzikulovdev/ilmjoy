import React from "react";
import Link from "next/link";
import { Calendar, Heart, History, Shield, Ticket, User } from "lucide-react";
import { ProfilePrivacyActions } from "@/components/profile/profile-actions";
import { Badge, Card } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const actor = await getCurrentSessionActor();
  const data = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <User className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-foreground">{actor.displayName}</h1>
              <Badge variant="outline">{actor.role}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Rejim: {actor.isDemoSession ? "Izolyatsiyalangan Demo Sessiya" : "Supabase Auth"} •
              Shahar: Toshkent
            </p>
          </div>
        </div>
        <Link
          href="/demo"
          className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-xs font-semibold text-foreground hover:bg-muted"
        >
          Rolni almashtirish
        </Link>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/passes" className="surface-card rounded-2xl p-4 hover:border-primary/40">
          <Ticket className="h-5 w-5 text-primary" />
          <p className="mt-2 text-2xl font-bold">{data.passes.length}</p>
          <p className="text-xs text-muted-foreground">Study Passlar</p>
        </Link>
        <Link href="/bookings" className="surface-card rounded-2xl p-4 hover:border-primary/40">
          <Calendar className="h-5 w-5 text-primary" />
          <p className="mt-2 text-2xl font-bold">{data.bookings.length}</p>
          <p className="text-xs text-muted-foreground">Bronlar</p>
        </Link>
        <Link href="/favorites" className="surface-card rounded-2xl p-4 hover:border-primary/40">
          <Heart className="h-5 w-5 text-primary" />
          <p className="mt-2 text-2xl font-bold">{data.favoritePlaces.length}</p>
          <p className="text-xs text-muted-foreground">Sevimlilar</p>
        </Link>
        <Link href="/visits" className="surface-card rounded-2xl p-4 hover:border-primary/40">
          <History className="h-5 w-5 text-primary" />
          <p className="mt-2 text-2xl font-bold">{data.visits.length}</p>
          <p className="text-xs text-muted-foreground">Tasdiqlangan tashriflar</p>
        </Link>
      </div>

      <Card className="p-6 space-y-3">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" /> Shaxsiy ma’lumotlar va xavfsizlik
        </h2>
        <p className="text-sm text-muted-foreground">
          QR Study Pass kodlari ichida telefon raqami yoki pasport ma’lumotlari saqlanmaydi.
          Production muhitida foydalanuvchi o‘z rozilik yozuvlarini ko‘rishi va hisobini o‘chirishi
          (`profiles.deleted_at` + auth cascade) mumkin.
        </p>
        <div className="pt-1">
          <ProfilePrivacyActions />
        </div>
      </Card>
    </div>
  );
}
