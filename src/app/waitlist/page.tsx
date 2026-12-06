"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";

export default function WaitlistPage() {
  const { pushToast } = useApp();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [city, setCity] = useState("Toshkent");
  const [interest, setInterest] = useState("Kutubxona va sokin o‘qish zallari");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          city,
          interest,
          consentGranted: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title:
            data.code === "DUPLICATE_WAITLIST"
              ? "Siz allaqachon ro‘yxatdasiz"
              : "Ro‘yxatdan o‘tishda xatolik",
          description: data.error,
          variant: "error",
        });
        return;
      }
      setDone(true);
      pushToast({ title: "Waitlistga muvaffaqiyatli qo‘shildingiz!", variant: "success" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <Card className="p-6 sm:p-8">
        <Badge variant="accent">
          <Sparkles className="h-3.5 w-3.5" /> Erta kirish ro‘yxati
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
          Ilk foydalanuvchilardan bo‘ling
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ushbu shakl haqiqiy foydalanuvchi qiziqishini yig‘adi — har bir yozuv admin va investor
          panelida real traction sifatida aks etadi (dublikatlar bloklanadi).
        </p>

        {done ? (
          <div className="mt-6 rounded-2xl bg-secondary p-5 text-secondary-foreground space-y-3">
            <p className="font-bold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Tabriklaymiz, ro‘yxatga qo‘shildingiz!
            </p>
            <p className="text-sm">
              Yangi hamkor maskanlar ishga tushganda sizga birinchilardan bo‘lib xabar beramiz.
            </p>
            <Link
              href="/demo"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Demo rejimni sinab ko‘rish →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Ismingiz
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Jasurbek Alimov"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Telefon raqami yoki Telegram username
              </label>
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+998 90 123 45 67 yoki @username"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Shahar
              </label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Qiziqish yo‘nalishi
              </label>
              <Select value={interest} onChange={(e) => setInterest(e.target.value)}>
                <option value="Kutubxona va sokin o‘qish zallari">
                  Kutubxona va sokin o‘qish zallari
                </option>
                <option value="Kovorking va ishlash joylari">Kovorking va ishlash joylari</option>
                <option value="IELTS / SAT / O‘quv markazlari">
                  IELTS / SAT / O‘quv markazlari
                </option>
                <option value="Universitet Guest Pass">Universitet Guest Pass</option>
                <option value="Kitob do‘konlari va aksiyalar">Kitob do‘konlari va aksiyalar</option>
              </Select>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4"
                required
              />
              <span>
                ILMJOY platformasi yangiliklari uchun aloqa ma’lumotlarimni saqlashga roziman
              </span>
            </label>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Saqlanmoqda..." : "Ilk foydalanuvchilardan bo‘ling"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
