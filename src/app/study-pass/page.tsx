import React from "react";
import Link from "next/link";
import { Lock, QrCode, ShieldCheck, Ticket } from "lucide-react";
import { StudyPassCard } from "@/components/pass/study-pass-card";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { getCurrentSessionActor } from "@/lib/auth/session";
import { getUserDashboardData } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function StudyPassOverviewPage() {
  const actor = await getCurrentSessionActor();
  const userData = await getUserDashboardData(actor.userId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-8">
      <div>
        <Badge variant="accent">Universal Raqamli Ruxsatnoma</Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          ILMJOY Study Pass
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kutubxonalar, kovorkinglar, universitet kutubxonalari va study kafelarga yagona imzolangan
          QR ruxsatnoma orqali kiring.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <QrCode className="h-6 w-6 text-primary mb-2" />
          <h2 className="text-sm font-bold text-foreground">HMAC-SHA256 Imzolangan QR</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Server tomonidan yaratilgan vaqtli token — shaxsiy telefon yoki pasport raqami QR
            ichiga yozilmaydi.
          </p>
        </Card>
        <Card className="p-4">
          <Lock className="h-6 w-6 text-primary mb-2" />
          <h2 className="text-sm font-bold text-foreground">Screenshotga qarshi himoya</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Har bir Pass bir martalik nonce va hamkor scope tekshiruviga ega — ishlatilgan QR qayta
            skanerlanmaydi.
          </p>
        </Card>
        <Card className="p-4">
          <ShieldCheck className="h-6 w-6 text-primary mb-2" />
          <h2 className="text-sm font-bold text-foreground">Faqat tasdiqlangan bron asosida</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Study Pass faqat haqiqiy yoki demo hamkor maskandagi tasdiqlangan bron orqali
            yaratiladi.
          </p>
        </Card>
      </div>

      {userData.passes.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">Sizning faol Study Passlaringiz</h2>
          {userData.passes.map((pass) => (
            <StudyPassCard key={pass.id} pass={pass} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title="Hozircha faol Study Pass yo‘q"
          description="Hamkor maskanlardan birida joy bron qiling — darhol Apple Wallet uslubidagi QR Study Pass yaratiladi."
          action={
            <Link
              href="/explore"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Maskan tanlash va bron qilish
            </Link>
          }
        />
      )}
    </div>
  );
}
