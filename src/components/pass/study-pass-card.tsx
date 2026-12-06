"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Lock, ShieldCheck, Ticket } from "lucide-react";
import { IlmjoyLogo } from "@/components/brand/ilmjoy-logo";
import { Badge, Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { StudyPass } from "@/types/domain";

interface StudyPassCardProps {
  pass: StudyPass;
}

export function StudyPassCard({ pass }: StudyPassCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(pass.qrToken, {
      width: 240,
      margin: 2,
      color: {
        dark: "#164E3B",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [pass.qrToken]);

  const statusMeta: Record<
    StudyPass["status"],
    { label: string; variant: "success" | "warning" | "danger" | "neutral" | "accent" }
  > = {
    active: { label: "Faol (Check-in kutilmoqda)", variant: "success" },
    checked_in: { label: "Maskanda (Checked-in)", variant: "accent" },
    used: { label: "Tashrif yakunlangan", variant: "neutral" },
    expired: { label: "Muddati tugagan", variant: "danger" },
    revoked: { label: "Bekor qilingan", variant: "danger" },
  };

  const currentStatus = statusMeta[pass.status];

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(pass.qrToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-[#164E3B] via-[#123D2E] to-[#0B261C] text-white shadow-xl p-5 sm:p-6"
      )}
    >
      {/* Top Apple Wallet-inspired pass strip */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-white/10 p-1.5 backdrop-blur-sm">
            <IlmjoyLogo variant="symbol" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-emerald-200/90">
              ILMJOY STUDY PASS
            </p>
            <p className="text-sm font-bold text-white">{pass.passCode}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          {pass.isDemo && (
            <span className="rounded-full bg-[#D4A65A] px-2.5 py-0.5 text-[10px] font-bold text-[#17211D]">
              DEMO PASS
            </span>
          )}
          <Badge variant={currentStatus.variant} className="bg-white/95 text-[#17211D]">
            {currentStatus.label}
          </Badge>
        </div>
      </div>

      {/* Main Pass Details */}
      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
              Foydalanuvchi
            </p>
            <p className="text-base font-semibold text-white">{pass.userDisplayName}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
              Maskan
            </p>
            <p className="text-base font-bold text-white">{pass.placeName}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                Amal qilish muddati
              </p>
              <p className="font-medium text-white">
                {(() => {
                  const d = new Date(pass.expiresAt);
                  const parts = new Intl.DateTimeFormat("en-GB", {
                    timeZone: "Asia/Tashkent",
                    day: "2-digit",
                    month: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  }).formatToParts(d);
                  const get = (k: string) => parts.find((p) => p.type === k)?.value ?? "";
                  const months = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];
                  const mLabel = months[Math.max(0, Number(get("month")) - 1)] ?? "";
                  return `${get("day")} ${mLabel}, ${get("hour")}:${get("minute")}`;
                })()}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                Bron holati
              </p>
              <p className="font-medium capitalize text-white">{pass.bookingStatus}</p>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3 text-xs text-emerald-50">
            <p className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4A65A]" /> Kirish qoidalari
            </p>
            <p className="mt-1 leading-relaxed text-emerald-100/90">
              {pass.accessRulesSummary}
            </p>
          </div>
        </div>

        {/* QR Code Area */}
        <div className="flex flex-col items-center rounded-2xl bg-white p-3.5 text-[#17211D] shadow-inner">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`ILMJOY QR Pass ${pass.passCode}`}
              width={168}
              height={168}
              className="h-40 w-40 rounded-lg"
            />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
              QR yuklanmoqda...
            </div>
          )}
          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-800">
            <Lock className="h-3 w-3" />
            <span>Bir martalik imzolangan token</span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopyToken}
            className="mt-2 w-full min-h-9 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Nusxalandi
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> QR Tokenni nusxalash
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-emerald-100/80">
        <span className="inline-flex items-center gap-1">
          <Ticket className="h-3.5 w-3.5" /> Screenshot himoyasi: server nonce tekshiruvi yoqilgan
        </span>
        <span>PII (telefon/pasport) QR ichiga yozilmaydi</span>
      </div>
    </div>
  );
}
