"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, LineChart, RotateCcw, Shield, User } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function DemoHubPage() {
  const router = useRouter();
  const { actor, switchDemoRole, resetDemoState } = useApp();

  const handleEnterRole = async (
    role: "user" | "partner_admin" | "investor" | "super_admin",
    targetPath: string,
    orgId?: string
  ) => {
    await switchDemoRole(role, orgId ?? null);
    router.push(targetPath);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <div className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="accent">Izolyatsiyalangan Demo Muhit</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
            ILMJOY Interaktiv Demo Markazi
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Ro‘yxatdan o‘tishsiz 3 ta asosiy rol ko‘rinishini sinab ko‘ring. Demo rollar real
            ma’lumotlar bazasiga ta’sir qilmaydi va bir tugma bilan tiklanadi.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={resetDemoState} className="shrink-0">
          <RotateCcw className="h-4 w-4" /> Demo holatini tiklash
        </Button>
      </div>

      {/* 3 Role Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <User className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">Foydalanuvchi sifatida</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Bo‘sh maskan toping, sana va vaqt tanlang, atomar bron qiling va imzolangan QR Study
              Pass oling.
            </p>
          </div>
          <Button
            type="button"
            className="mt-5 w-full"
            onClick={() => handleEnterRole("user", "/places/markaziy-mutolaa-zali-demo")}
          >
            Foydalanuvchi oqimini boshlash
          </Button>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">Hamkor sifatida</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              1 bosish bilan bandlikni (Bo‘sh / O‘rtacha / To‘la) yangilang, QR Pass ni Check-in va
              Check-out qiling.
            </p>
          </div>
          <Button
            type="button"
            className="mt-5 w-full"
            onClick={() => handleEnterRole("partner_admin", "/partner", "demo-org-01")}
          >
            Hamkor paneliga kirish
          </Button>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <LineChart className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">Investor sifatida</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Haqiqiy (Actual) va Demo metrikalarni ajratib ko‘ring, Unit Economics kalkulyatori va
              3 ta ssenariyni tahlil qiling.
            </p>
          </div>
          <Button
            type="button"
            className="mt-5 w-full"
            onClick={() => handleEnterRole("investor", "/investor")}
          >
            Investor dashboardini ochish
          </Button>
        </Card>
      </div>

      {/* 10-step Demo Walkthrough */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-foreground">
            10 qadamli to‘liq end-to-end demo ssenariy
          </h2>
          <Badge variant="outline">Joriy rol: {actor.displayName}</Badge>
        </div>
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 text-sm text-muted-foreground">
          <li>1. Foydalanuvchi bo‘sh maskanni topadi (`/explore` yoki `/map`)</li>
          <li>2. Maskan profilini ochadi (`/places/markaziy-mutolaa-zali-demo`)</li>
          <li>3. Sana va vaqt oralig‘ini tanlaydi</li>
          <li>4. Joyni atomar bron qiladi</li>
          <li>5. Imzolangan QR Study Pass oladi (`/passes`)</li>
          <li>6. Hamkor panelida bron ko‘rinadi (`/partner/bookings`)</li>
          <li>7. Hamkor QR Scanner orqali Check-in qiladi (`/partner/scanner`)</li>
          <li>8. Bandlik va faol tashriflar soni yangilanadi</li>
          <li>9. Foydalanuvchi tashrif tarixini ko‘radi (`/visits`)</li>
          <li>10. Investor dashboardida Demo statistikasi jonli yangilanadi (`/investor`)</li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleEnterRole("super_admin", "/admin")}
          >
            <Shield className="h-4 w-4" /> Demo Super Admin ko‘rinishi
          </Button>
          <Link
            href="/places/markaziy-mutolaa-zali-demo"
            className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            1-qadamga o‘tish →
          </Link>
        </div>
      </Card>
    </div>
  );
}
