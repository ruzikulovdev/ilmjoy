import React from "react";
import { BookingsClient } from "@/components/places/bookings-client";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const actor = await getCurrentSessionActor();
  const data = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Mening bronlarim</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Faol, yakunlangan va bekor qilingan bronlar (Asia/Tashkent)
        </p>
      </div>
      <BookingsClient initialBookings={data.bookings} />
    </div>
  );
}
