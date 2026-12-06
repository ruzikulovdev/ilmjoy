"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  MapPin,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "General Dashboard", icon: LayoutDashboard },
  { href: "/admin/places", label: "Places & Yangi qo‘shish", icon: MapPin },
  { href: "/admin/verification", label: "Verification", icon: CheckSquare },
  { href: "/admin/import", label: "CSV / JSON Import", icon: FileSpreadsheet },
  { href: "/admin/partners", label: "Partners & Arizalar", icon: Building2 },
  { href: "/admin/users", label: "Users & Waitlist", icon: Users },
  { href: "/admin/reports", label: "Reports & Audit Logs", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { actor, switchDemoRole } = useApp();

  if (actor.role !== "super_admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Card className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/12 text-error">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Super Admin ruxsati talab qilinadi
          </h1>
          <p className="text-sm text-muted-foreground">
            Joriy rolingiz (<strong>{actor.role}</strong>) moderatsiya va import amallariga ruxsatga
            ega emas. Demo muhitini ko‘rish uchun Demo Admin roliga o‘tishingiz mumkin (real DB ga
            ta’sir qilmaydi).
          </p>
          <Button type="button" onClick={() => switchDemoRole("super_admin")}>
            Demo Admin sifatida ko‘rish
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="surface-card h-fit rounded-2xl p-3">
          <div className="mb-3 px-2 pt-1">
            <Badge variant="accent">Super Admin (Demo Scope)</Badge>
            <p className="mt-1.5 text-xs font-semibold text-foreground">{actor.displayName}</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {ADMIN_NAV.map((item) => {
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
