import React from "react";
import { PartnerShell } from "@/components/partner/partner-shell";
import { Card } from "@/components/ui/primitives";

export default function PartnerSettingsPage() {
  return (
    <PartnerShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-foreground">Hamkor sozlamalari</h1>
        <Card className="p-5 space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>Vaqt mintaqasi:</strong> Asia/Tashkent
          </p>
          <p>
            <strong>Bekor qilish qoidasi:</strong> Tashrifdan kamida 1 soat oldin bekor qilish
            ruxsat etiladi.
          </p>
          <p>
            <strong>Telegram Bot bandlik tugmalari:</strong> `/occupancy` buyrug‘i faqat tasdiqlangan
            hamkor xodimlariga biriktiriladi.
          </p>
        </Card>
      </div>
    </PartnerShell>
  );
}
