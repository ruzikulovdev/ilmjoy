"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, XCircle } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import type { Booking } from "@/types/domain";

export function BookingsClient({ initialBookings }: { initialBookings: Booking[] }) {
  const { pushToast } = useApp();
  const [bookings, setBookings] = useState(initialBookings);

  const handleCancel = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Bekor qilinmadi", description: data.error, variant: "error" });
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    pushToast({ title: "Bron bekor qilindi", variant: "success" });
  };

  if (bookings.length === 0) {
    return (
      <EmptyState
        icon={<Calendar className="h-6 w-6" />}
        title="Hozircha bronlar yo‘q"
        description="O‘zingizga qulay maskanni tanlab joy bron qiling — barcha bronlar shu yerda ko‘rinadi."
        action={
          <Link
            href="/explore"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Maskan qidirish
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <Card key={b.id} className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  b.status === "confirmed" || b.status === "checked_in"
                    ? "success"
                    : b.status === "cancelled"
                      ? "danger"
                      : "neutral"
                }
              >
                {b.status}
              </Badge>
              {b.isDemo && <Badge variant="outline">DEMO</Badge>}
            </div>
            <Link
              href={`/places/${b.placeSlug}`}
              className="mt-2 block text-base font-bold text-foreground hover:text-primary"
            >
              {b.placeName}
            </Link>
            <p className="text-xs text-muted-foreground mt-0.5">
              {b.spaceName} • {b.date} ({b.startTime}–{b.endTime}, {b.timezone})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/passes"
              className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              Passni ko‘rish
            </Link>
            {(b.status === "confirmed" || b.status === "pending") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCancel(b.id)}
              >
                <XCircle className="h-4 w-4 text-error" /> Bekor qilish
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
