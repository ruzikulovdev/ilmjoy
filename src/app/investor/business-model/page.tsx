import React from "react";
import { InvestorShell } from "@/components/investor/investor-shell";
import { Badge, Card } from "@/components/ui/primitives";

const REVENUE_STREAMS = [
  {
    num: "01",
    title: "Hamkorlar uchun SaaS obunasi",
    desc: "Bandlik boshqaruvi, QR Check-in, analitika va filiallar boshqaruvi uchun oylik obuna.",
  },
  {
    num: "02",
    title: "Kovorking va xona bronidan komissiya",
    desc: "Pullik ish o‘rinlari va uchrashuv xonalari bronlaridan olinadigan foiz komissiyasi.",
  },
  {
    num: "03",
    title: "O‘quv markazlariga Lead Generation",
    desc: "Rozilik asosida yuborilgan sifatli sinov darsi / kurs arizalari (yoki konversiyalar) uchun to‘lov.",
  },
  {
    num: "04",
    title: "Universitetlarga abituriyent jalb qilish",
    desc: "Campus Guest Pass, Open Day va abituriyent maslahat dasturlari hamkorligi.",
  },
  {
    num: "05",
    title: "Kitob do‘konlarining premium profili",
    desc: "Katalog joylashtirish, kitob so‘rovlari va Study Pass chegirma kampaniyalari.",
  },
  {
    num: "06",
    title: "Reklama va maxsus takliflar",
    desc: "30 kun — 30 maskan va hamkorlikdagi tematik o‘quv kampaniyalari.",
  },
  {
    num: "07",
    title: "Kelajakda foydalanuvchilar uchun Pro obuna",
    desc: "Keyingi bosqichda (P2) kengaytirilgan Study Pass va bonus imtiyozlari.",
  },
];

export default function InvestorBusinessModelPage() {
  return (
    <InvestorShell>
      <div className="space-y-6">
        <div>
          <Badge variant="accent">B2B + Marketplace Monetizatsiya</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-foreground">
            ILMJOY Business Model (7 ta daromad yo‘nalishi)
          </h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {REVENUE_STREAMS.map((item) => (
            <Card key={item.num} className="p-5">
              <span className="text-xs font-extrabold text-primary">{item.num}</span>
              <h2 className="mt-1 text-base font-bold text-foreground">{item.title}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{item.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </InvestorShell>
  );
}
