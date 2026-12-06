"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Briefcase,
  Calculator,
  Globe2,
  LineChart,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const INVESTOR_NAV = [
  { href: "/investor", label: "Overview", icon: LineChart },
  { href: "/investor/market", label: "Market Opportunity", icon: Globe2 },
  { href: "/investor/traction", label: "Traction", icon: Activity },
  { href: "/investor/business-model", label: "Business Model", icon: Briefcase },
  { href: "/investor/unit-economics", label: "Unit Economics", icon: Calculator },
];

export function InvestorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { actor, switchDemoRole } = useApp();

  const isAuthorized = actor.role === "investor" || actor.role === "super_admin";

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Card className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Investor Dashboard maxsus ruxsat talab qiladi
          </h1>
          <p className="text-sm text-muted-foreground">
            Joriy rolingiz: <strong>{actor.role}</strong>. Investor ko‘rinishi faqat agregatsiyalangan
            biznes ko‘rsatkichlarini ochadi va shaxsiy foydalanuvchi ma’lumotlariga (PII) kira
            olmaydi.
          </p>
          <Button type="button" onClick={() => switchDemoRole("investor")}>
            Investor Demo Mode ga kirish
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="surface-card h-fit rounded-2xl p-3 space-y-3">
          <div className="px-2 pt-1">
            <Badge variant="accent">Investor Demo Mode</Badge>
            <p className="mt-1.5 text-xs font-semibold text-foreground">{actor.displayName}</p>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
              <Lock className="h-3 w-3" /> Shaxsiy ma’lumotlar (PII) yopilgan
            </p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {INVESTOR_NAV.map((item) => {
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
