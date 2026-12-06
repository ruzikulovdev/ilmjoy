import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BRAND_CONFIG } from "@/config/brand";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrencyUzs(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Noma’lum";
  }
  if (amount === 0) {
    return "Bepul";
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${formatted} ${BRAND_CONFIG.currency.symbol}`;
}

export function getTashkentNowParts(date: Date = new Date()): {
  dateStr: string;
  timeStr: string;
  dayKey: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  minutesSinceMidnight: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: BRAND_CONFIG.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hourRaw = get("hour");
  const hour = hourRaw === "24" ? "00" : hourRaw;
  const minute = get("minute");
  const weekdayRaw = get("weekday").toLowerCase().slice(0, 3);

  const dayMap: Record<string, "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat"> = {
    sun: "sun",
    mon: "mon",
    tue: "tue",
    wed: "wed",
    thu: "thu",
    fri: "fri",
    sat: "sat",
  };

  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${hour}:${minute}`,
    dayKey: dayMap[weekdayRaw] ?? "mon",
    minutesSinceMidnight: Number(hour) * 60 + Number(minute),
  };
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/o['‘’`]/g, "o")
    .replace(/g['‘’`]/g, "g")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatRelativeTimeUz(isoDate: string | null | undefined, nowMs = Date.now()): string {
  if (!isoDate) return "Yangilanmagan";
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return "Yangilanmagan";
  const diffMinutes = Math.max(0, Math.floor((nowMs - ts) / 60_000));
  if (diffMinutes < 1) return "Hozirgina";
  if (diffMinutes < 60) return `${diffMinutes} daqiqa oldin`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} soat oldin`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} kun oldin`;
}
