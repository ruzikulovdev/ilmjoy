"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  QrCode,
  Settings,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const PARTNER_NAV = [
  { href: "/partner", label: "Overview", icon: LayoutDashboard },
  { href: "/partner/places", label: "Filiallar", icon: Building2 },
  { href: "/partner/occupancy", label: "Bandlik", icon: Activity },
  { href: "/partner/bookings", label: "Bronlar", icon: CalendarCheck },
  { href: "/partner/scanner", label: "QR Scanner & Pass", icon: QrCode },
  { href: "/partner/offers", label: "Takliflar", icon: Sparkles },
  { href: "/partner/courses", label: "Kurslar", icon: BookOpen },
  { href: "/partner/leads", label: "Leads", icon: Users },
  { href: "/partner/analytics", label: "Analitika", icon: BarChart3 },
  { href: "/partner/settings", label: "Sozlamalar", icon: Settings },
];

export function PartnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { actor, switchDemoRole } = useApp();

  const isAuthorized =
    actor.role === "partner_staff" ||
    actor.role === "partner_admin" ||
    actor.role === "super_admin";

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Card className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-warning">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Hamkor paneli uchun ruxsat talab qilinadi
          </h1>
          <p className="text-sm text-muted-foreground">
            Joriy rolingiz: <strong>{actor.role}</strong>. Ushbu bo‘lim faqat Hamkor xodimi yoki
            Hamkor administratoriga ochiq.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              onClick={() => switchDemoRole("partner_admin", "demo-org-01")}
            >
              Demo Partner Admin sifatida kirish
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => switchDemoRole("partner_staff", "demo-org-01")}
            >
              Demo Partner Staff sifatida kirish
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="surface-card h-fit rounded-2xl p-3">
          <div className="mb-3 px-2 pt-1">
            <Badge variant="success">Hamkor Paneli</Badge>
            <p className="mt-1.5 text-xs font-semibold text-foreground truncate">
              {actor.displayName}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Org: {actor.organizationId ?? "Barcha filiallar"}
            </p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {PARTNER_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3 text-xs font-semibold transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </div>
  );
}
