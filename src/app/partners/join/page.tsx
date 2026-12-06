"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import type { PlaceCategoryId } from "@/types/domain";

export default function PartnerJoinPage() {
  const { pushToast } = useApp();
  const [organizationName, setOrganizationName] = useState("");
  const [category, setCategory] = useState<PlaceCategoryId>("coworking");
  const [branchesCount, setBranchesCount] = useState(1);
  const [contactPerson, setContactPerson] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [partnershipType, setPartnershipType] = useState("Pilot hamkorlik (30 kun — 30 maskan)");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/partners/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationName,
        category,
        branchesCount,
        contactPerson,
        contactInfo,
        partnershipType,
        notes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Ariza yuborilmadi", description: data.error, variant: "error" });
      return;
    }
    setDone(true);
    pushToast({ title: "Hamkorlik arizasi qabul qilindi!", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <Card className="p-6 sm:p-8">
        <Badge>B2B Hamkorlik</Badge>
        <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
          ILMJOY Hamkoriga aylaning
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ariza ko‘rib chiqilgach va pilot/LOI kelishuvi tasdiqlangach tashkilotingizga Active
          Partner maqomi beriladi.
        </p>

        {done ? (
          <div className="mt-6 rounded-2xl bg-secondary p-5 text-secondary-foreground">
            <p className="font-bold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Arizangiz Super Admin ko‘rigiga yuborildi!
            </p>
            <p className="mt-1 text-sm">
              Haqiqiy kelishuv imzolangach Admin paneli orqali Active Partner holati faollashtiriladi.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Tashkilot nomi
                </label>
                <Input
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Masalan: Bilim Hub"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Kategoriya
                </label>
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PlaceCategoryId)}
                >
                  <option value="library">Kutubxona</option>
                  <option value="education_center">O‘quv markazi</option>
                  <option value="university">Universitet</option>
                  <option value="bookstore">Kitob do‘koni</option>
                  <option value="coworking">Kovorking</option>
                  <option value="study_cafe">Study Cafe</option>
                  <option value="other">Boshqa bilim maskani</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Filiallar soni
                </label>
                <Input
                  type="number"
                  min={1}
                  value={branchesCount}
                  onChange={(e) => setBranchesCount(Number(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Hamkorlik turi
                </label>
                <Select
                  value={partnershipType}
                  onChange={(e) => setPartnershipType(e.target.value)}
                >
                  <option value="Pilot hamkorlik (30 kun — 30 maskan)">
                    Pilot hamkorlik (30 kun — 30 maskan)
                  </option>
                  <option value="Bandlik va QR Study Pass integratsiyasi">
                    Bandlik va QR Study Pass
                  </option>
                  <option value="O‘quv markazi Lead Generation">O‘quv markazi Lead Generation</option>
                  <option value="University Guest Pass">University Guest Pass</option>
                  <option value="Kitob do‘koni katalog hamkorligi">Kitob do‘koni hamkorligi</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Mas’ul shaxs
                </label>
                <Input
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Ism familiya"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Aloqa (telefon yoki Telegram)
                </label>
                <Input
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="+998... yoki @username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Qo‘shimcha izoh
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Maskan sig‘imi, ish vaqti yoki maxsus talablar..."
              />
            </div>

            <Button type="submit" className="w-full">
              <Building2 className="h-4 w-4" /> Hamkorlik arizasini yuborish
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
