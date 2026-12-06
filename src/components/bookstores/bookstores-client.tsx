"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Search, Send } from "lucide-react";
import { PlaceCard } from "@/components/places/place-card";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { formatCurrencyUzs, sanitizeExternalUrl } from "@/lib/utils";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { BookstoreBookItem } from "@/types/domain";

export function BookstoresClient({
  places,
  books,
}: {
  places: PlaceWithDistance[];
  books: BookstoreBookItem[];
}) {
  const { pushToast } = useApp();
  const [bookQuery, setBookQuery] = useState("");
  const [selectedPlaceId, setSelectedPlaceId] = useState(places[0]?.id ?? "");
  const [bookTitle, setBookTitle] = useState("");
  const [authorOrIsbn, setAuthorOrIsbn] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterContact, setRequesterContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const filteredBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    if (!q) return books;
    return books.filter((b) =>
      `${b.title} ${b.author} ${b.category} ${b.isbn ?? ""} ${b.placeName}`
        .toLowerCase()
        .includes(q)
    );
  }, [bookQuery, books]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/bookstores/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        placeId: selectedPlaceId,
        bookTitle,
        authorOrIsbn,
        requesterName,
        requesterContact,
        consentGranted: consent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "So‘rov yuborilmadi", description: data.error, variant: "error" });
      return;
    }
    setSubmitted(true);
    pushToast({ title: "Kitob mavjudligi so‘rovi yuborildi", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>Kitob do‘konlari ekotizimi</Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Toshkent kitob do‘konlari va kitob qidiruvi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Do‘konlar xaritasi, Study Pass chegirmalari va kitob mavjudligi bo‘yicha tezkor so‘rov
          </p>
        </div>
        <Link
          href="/map"
          className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
        >
          Xaritada ko‘rish
        </Link>
      </div>

      {/* Bookstores Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p) => (
          <div key={p.id} className="space-y-2">
            <PlaceCard place={p} />
            {sanitizeExternalUrl(p.website) && (
              <a
                href={sanitizeExternalUrl(p.website)!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Rasmiy do‘kon saytiga o‘tish <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Partner Books + Availability Request */}
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" /> Hamkor do‘konlar qo‘lda joylashtirgan kitoblar
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                placeholder="Kitob, muallif yoki ISBN..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredBooks.map((bk) => (
              <div key={bk.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{bk.language}</Badge>
                  <Badge variant={bk.availabilityStatus === "in_stock" ? "success" : "warning"}>
                    {bk.availabilityStatus === "in_stock" ? "Mavjud" : "Cheklangan"}
                  </Badge>
                </div>
                <h3 className="mt-2 font-bold text-foreground">{bk.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {bk.author} {bk.isbn ? `• ISBN: ${bk.isbn}` : ""}
                </p>
                <p className="mt-2 text-xs text-primary font-medium">{bk.placeName}</p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {formatCurrencyUzs(bk.priceUzs)}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Send className="h-5 w-5 text-primary" /> Kitob mavjudligi haqida so‘rov
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Qidirayotgan kitobingiz do‘konda bor-yo‘qligini tekshirtiring (MVPda savat/yetkazib
            berish yo‘q).
          </p>

          {submitted ? (
            <div className="mt-4 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
              So‘rovingiz do‘kon ma’muriyatiga yuborildi. Tez orada siz bilan bog‘lanishadi.
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="mt-4 space-y-3">
              <select
                value={selectedPlaceId}
                onChange={(e) => setSelectedPlaceId(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm"
              >
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Input
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Kitob nomi"
                required
              />
              <Input
                value={authorOrIsbn}
                onChange={(e) => setAuthorOrIsbn(e.target.value)}
                placeholder="Muallif yoki ISBN (ixtiyoriy)"
              />
              <Input
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="Ismingiz"
                required
              />
              <Input
                value={requesterContact}
                onChange={(e) => setRequesterContact(e.target.value)}
                placeholder="Telefon yoki @telegram"
                required
              />
              <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                  required
                />
                <span>Aloqa ma’lumotlarimni do‘konga uzatishga roziman</span>
              </label>
              <Button type="submit" className="w-full">
                So‘rov yuborish
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
