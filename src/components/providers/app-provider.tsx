"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getDictionary, type TranslationDictionary } from "@/i18n/dictionaries";
import type { LocaleCode, SessionActor, UserRole } from "@/types/domain";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error";
}

interface TelegramWebAppLike {
  ready?: () => void;
  expand?: () => void;
  colorScheme?: "light" | "dark";
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred?: (type: "success" | "warning" | "error") => void;
  };
  BackButton?: {
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
    offClick?: (cb: () => void) => void;
  };
  initData?: string;
}

interface AppContextValue {
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  t: TranslationDictionary;
  theme: "light" | "dark";
  toggleTheme: () => void;
  actor: SessionActor;
  isTelegramMiniApp: boolean;
  triggerHaptic: (type?: "light" | "success" | "error") => void;
  switchDemoRole: (role: UserRole, organizationId?: string | null) => Promise<void>;
  resetDemoState: () => Promise<void>;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const DEFAULT_ACTOR: SessionActor = {
  userId: "demo-user-01",
  displayName: "Aziza Karimova (Demo)",
  role: "user",
  organizationId: null,
  isDemoSession: true,
  authMode: "demo",
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  initialActor,
}: {
  children: React.ReactNode;
  initialActor?: SessionActor;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<LocaleCode>("uz");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [actor, setActor] = useState<SessionActor>(initialActor ?? DEFAULT_ACTOR);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isTelegramMiniApp, setIsTelegramMiniApp] = useState(false);

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("ilmjoy_locale") as LocaleCode | null;
    const savedTheme = window.localStorage.getItem("ilmjoy_theme") as "light" | "dark" | null;

    const win = window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } };
    const tg = win.Telegram?.WebApp;

    queueMicrotask(() => {
      if (savedLocale === "uz" || savedLocale === "ru" || savedLocale === "en") {
        setLocaleState(savedLocale);
      }
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      } else if (tg?.colorScheme === "dark") {
        setTheme("dark");
        document.documentElement.classList.add("dark");
      }
      if (tg) {
        setIsTelegramMiniApp(true);
      }
    });

    if (tg) {
      tg.ready?.();
      tg.expand?.();
      if (tg.initData && tg.initData.length > 0) {
        fetch("/api/telegram/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: tg.initData }),
        }).catch(() => {
          // Ignore silently in standalone demo mode when bot token is absent
        });
      }
    }
  }, []);

  const setLocale = useCallback((next: LocaleCode) => {
    setLocaleState(next);
    window.localStorage.setItem("ilmjoy_locale", next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem("ilmjoy_theme", next);
      return next;
    });
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const triggerHaptic = useCallback((type: "light" | "success" | "error" = "light") => {
    const win = window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } };
    const hf = win.Telegram?.WebApp?.HapticFeedback;
    if (!hf) return;
    if (type === "light") hf.impactOccurred?.("light");
    else hf.notificationOccurred?.(type);
  }, []);

  const switchDemoRole = useCallback(
    async (role: UserRole, organizationId?: string | null) => {
      const res = await fetch("/api/demo/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch_role", role, organizationId }),
      });
      if (res.ok) {
        const data = await res.json();
        setActor(data.actor);
        triggerHaptic("success");
        pushToast({
          title: `Rol almashdi: ${data.actor.displayName}`,
          variant: "success",
        });
        router.refresh();
      }
    },
    [pushToast, router, triggerHaptic]
  );

  const resetDemoState = useCallback(async () => {
    const res = await fetch("/api/demo/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_demo" }),
    });
    if (res.ok) {
      triggerHaptic("success");
      pushToast({
        title: "Demo holati boshlang‘ich ko‘rinishga qaytarildi",
        variant: "success",
      });
      router.refresh();
    }
  }, [pushToast, router, triggerHaptic]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      t: getDictionary(locale),
      theme,
      toggleTheme,
      actor,
      isTelegramMiniApp,
      triggerHaptic,
      switchDemoRole,
      resetDemoState,
      pushToast,
    }),
    [
      actor,
      isTelegramMiniApp,
      locale,
      pushToast,
      resetDemoState,
      setLocale,
      switchDemoRole,
      theme,
      toggleTheme,
      triggerHaptic,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col gap-2 md:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto surface-card flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg"
          >
            <span
              className={
                toast.variant === "error"
                  ? "mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-error"
                  : toast.variant === "success"
                    ? "mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-success"
                    : "mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary"
              }
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-muted-foreground">{toast.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
