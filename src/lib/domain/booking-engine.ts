import type { BookableSpace, Booking, BookingStatus, PartnerQuota } from "@/types/domain";

const ACTIVE_BOOKING_STATUSES = new Set<BookingStatus>(["pending", "confirmed", "checked_in"]);

export function parseHhMmToMinutes(time: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) return -1;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return -1;
  return hh * 60 + mm;
}

export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const start = parseHhMmToMinutes(startTime);
  const end = parseHhMmToMinutes(endTime);
  if (start < 0 || end < 0 || end <= start) {
    return -1;
  }
  return end - start;
}

export function slotsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const a1 = parseHhMmToMinutes(startA);
  const a2 = parseHhMmToMinutes(endA);
  const b1 = parseHhMmToMinutes(startB);
  const b2 = parseHhMmToMinutes(endB);
  if (a1 < 0 || a2 < 0 || b1 < 0 || b2 < 0) return false;
  return a1 < b2 && a2 > b1;
}

export interface AvailabilityCheckResult {
  available: boolean;
  overlappingCount: number;
  remainingCapacity: number;
  reason?: string;
}

export function checkSpaceAvailability(
  space: BookableSpace,
  existingBookings: Booking[],
  date: string,
  startTime: string,
  endTime: string
): AvailabilityCheckResult {
  const duration = calculateDurationMinutes(startTime, endTime);
  if (duration <= 0) {
    return {
      available: false,
      overlappingCount: 0,
      remainingCapacity: 0,
      reason: "Tugash vaqti boshlanish vaqtidan keyin bo‘lishi kerak.",
    };
  }

  if (duration > space.maxDurationMinutes) {
    return {
      available: false,
      overlappingCount: 0,
      remainingCapacity: 0,
      reason: `Maksimal ruxsat etilgan davomiylik: ${space.maxDurationMinutes} daqiqa.`,
    };
  }

  const overlappingCount = existingBookings.filter(
    (b) =>
      b.spaceId === space.id &&
      b.date === date &&
      ACTIVE_BOOKING_STATUSES.has(b.status) &&
      slotsOverlap(startTime, endTime, b.startTime, b.endTime)
  ).length;

  const remainingCapacity = Math.max(0, space.capacity - overlappingCount);
  if (remainingCapacity <= 0) {
    return {
      available: false,
      overlappingCount,
      remainingCapacity: 0,
      reason: "Tanlangan vaqt oralig‘ida bo‘sh o‘rin qolmagan.",
    };
  }

  return {
    available: true,
    overlappingCount,
    remainingCapacity,
  };
}

export interface QuotaEligibilityResult {
  eligible: boolean;
  remainingToday: number;
  reason?: string;
}

export function evaluatePartnerQuotaEligibility(
  quota: PartnerQuota,
  params: {
    date: string;
    startTime: string;
    endTime: string;
    userPastUsesForQuota: number;
    isNewUser: boolean;
  }
): QuotaEligibilityResult {
  if (!quota.active) {
    return { eligible: false, remainingToday: 0, reason: "Ushbu kvota hozir faol emas." };
  }

  if (!quota.availableDates.includes(params.date)) {
    return {
      eligible: false,
      remainingToday: 0,
      reason: "Tanlangan sana hamkor kvotasi taqvimiga kiritilmagan.",
    };
  }

  const remainingToday = Math.max(0, quota.dailyQuota - quota.usedToday);
  if (remainingToday <= 0) {
    return { eligible: false, remainingToday: 0, reason: "Bugungi bepul kvota tugagan." };
  }

  if (params.userPastUsesForQuota >= quota.perUserLimit) {
    return {
      eligible: false,
      remainingToday,
      reason: "Bir foydalanuvchi uchun limitga yetildi.",
    };
  }

  if (quota.newUsersOnly && !params.isNewUser) {
    return {
      eligible: false,
      remainingToday,
      reason: "Bu taklif faqat yangi foydalanuvchilar uchun.",
    };
  }

  const duration = calculateDurationMinutes(params.startTime, params.endTime);
  if (duration <= 0 || duration > quota.maxDurationMinutes) {
    return {
      eligible: false,
      remainingToday,
      reason: `Kvota bo‘yicha maksimal davomiylik: ${quota.maxDurationMinutes} daqiqa.`,
    };
  }

  const [winStart, winEnd] = quota.timeWindow.split("-");
  if (winStart && winEnd) {
    const s = parseHhMmToMinutes(params.startTime);
    const e = parseHhMmToMinutes(params.endTime);
    const ws = parseHhMmToMinutes(winStart);
    const we = parseHhMmToMinutes(winEnd);
    if (s < ws || e > we) {
      return {
        eligible: false,
        remainingToday,
        reason: `Kvota faqat ${quota.timeWindow} vaqt oralig‘ida amal qiladi.`,
      };
    }
  }

  return { eligible: true, remainingToday };
}
