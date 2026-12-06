"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  Home,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Ticket,
  User,
} from "lucide-react";
import { IlmjoyLogo } from "@/components/brand/ilmjoy-logo";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils";
import type { LocaleCode, UserRole } from "@/types/domain";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t, theme, toggleTheme, actor, switchDemoRole, resetDemoState } =
    useApp();

  const desktopLinks = [
    { href: "/", label: t.nav.home },
    { href: "/explore", label: t.nav.explore },
    { href: "/map", label: t.nav.map },
    { href: "/offers", label: t.nav.offers },
    { href: "/passes", label: t.nav.pass },
    { href: "/partner", label: t.nav.partner },
    { href: "/investor", label: t.nav.investor },
    { href: "/admin", label: t.nav.admin },
  ];

  const mobileBottomLinks = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/map", label: t.nav.map, icon: MapPin },
    { href: "/explore", label: t.nav.search, icon: Search },
    { href: "/passes", label: t.nav.pass, icon: Ticket },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-clip">
      {/* Demo Mode Isolation & Role Switcher Strip */}
      <div className="border-b border-border bg-secondary/70 px-3 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto sm:flex-1">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
              DEMO
            </span>
            <p className="truncate text-secondary-foreground">{t.demoBanner}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <label htmlFor="demo-role-select" className="sr-only">
              Demo rol
            </label>
            <select
              id="demo-role-select"
              value={actor.role}
              onChange={(e) => switchDemoRole(e.target.value as UserRole)}
              className="min-h-8 rounded-lg border border-border bg-card px-2 text-xs font-medium text-foreground"
            >
              <option value="user">User (Talaba)</option>
              <option value="guest">Guest (Mehmon)</option>
              <option value="partner_staff">Partner Staff</option>
              <option value="partner_admin">Partner Admin</option>
              <option value="investor">Investor</option>
              <option value="super_admin">Demo Admin</option>
            </select>
            <button
              type="button"
              onClick={resetDemoState}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
              title={t.actions.resetDemo}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.actions.resetDemo}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="shrink-0">
              <IlmjoyLogo />
            </Link>

            <nav aria-label="Asosiy navigatsiya" className="hidden lg:flex items-center gap-1">
              {desktopLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-secondary text-secondary-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/demo"
              className="hidden sm:inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Compass className="h-4 w-4 text-primary" />
              <span>{t.nav.demo}</span>
            </Link>

            <select
              aria-label="Tilni tanlash"
              value={locale}
              onChange={(e) => setLocale(e.target.value as LocaleCode)}
              className="min-h-11 rounded-xl border border-border bg-card px-2.5 text-xs font-semibold text-foreground"
            >
              <option value="uz">UZ</option>
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/notifications"
              aria-label="Bildirishnomalar"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted"
            >
              <Bell className="h-4 w-4" />
            </Link>

            <Link
              href="/profile"
              aria-label="Profil"
              className="hidden md:inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-95"
            >
              <User className="h-4 w-4" />
              <span className="max-w-28 truncate">{actor.displayName.split(" ")[0]}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-24 md:pb-10">{children}</main>

      {/* Footer (Desktop & Tablet) */}
      <footer className="hidden md:block border-t border-border bg-card/70 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <IlmjoyLogo />
            <p className="mt-2 max-w-md text-xs text-muted-foreground">
              {t.tagline} Vaqtinchalik brend nomi — yagona konfiguratsiya orqali boshqariladi.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
            <Link href="/waitlist" className="hover:text-foreground">
              {t.actions.joinWaitlist}
            </Link>
            <Link href="/partners/join" className="hover:text-foreground">
              {t.actions.becomePartner}
            </Link>
            <Link href="/bookstores" className="hover:text-foreground">
              {t.categories.bookstore}
            </Link>
            <Link href="/education-centers" className="hover:text-foreground">
              {t.categories.education_center}
            </Link>
            <Link href="/universities" className="hover:text-foreground">
              {t.categories.university}
            </Link>
            <Link href="/study-pass" className="hover:text-foreground">
              ILMJOY Study Pass
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (5 items, 44px+ targets) */}
      <nav
        aria-label="Mobil navigatsiya"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5">
          {mobileBottomLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors",
                  active ? "text-primary font-semibold" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
