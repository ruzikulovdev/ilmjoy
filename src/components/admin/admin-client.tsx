"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, PlusCircle, ShieldCheck, Upload } from "lucide-react";
import { TASHKENT_DISTRICTS } from "@/config/brand";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import type { CsvImportPreviewResult } from "@/lib/domain/csv-import";
import type {
  ImportBatchRecord,
  PartnerApplication,
  PartnerStatus,
  Place,
  PlaceCategoryId,
  SystemSettings,
  VerificationStatus,
} from "@/types/domain";

export function AdminPlacesClient({ initialPlaces }: { initialPlaces: Place[] }) {
  const { pushToast } = useApp();
  const [places, setPlaces] = useState(initialPlaces);
  const [name, setName] = useState("");
  const [district, setDistrict] = useState<string>(TASHKENT_DISTRICTS[0]);
  const [category, setCategory] = useState<PlaceCategoryId>("library");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("41.3111");
  const [longitude, setLongitude] = useState("69.2797");
  const [description, setDescription] = useState("");
  const [freeOrPaid, setFreeOrPaid] = useState<"free" | "paid" | "hybrid">("free");
  const [wifi, setWifi] = useState(true);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/places", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        district,
        category,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        description,
        freeOrPaid,
        wifiAvailability: wifi,
        targetScope: "demo",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Obyekt qo‘shilmadi", description: data.error, variant: "error" });
      return;
    }
    setPlaces((prev) => [data.place, ...prev]);
    setName("");
    setAddress("");
    setDescription("");
    pushToast({ title: "Yangi obyekt katalogga qo‘shildi!", variant: "success" });
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-primary" /> Yangi obyekt qo‘shish
        </h2>
        <form onSubmit={handleCreate} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Obyekt nomi"
            required
          />
          <Select value={category} onChange={(e) => setCategory(e.target.value as PlaceCategoryId)}>
            <option value="library">Kutubxona</option>
            <option value="education_center">O‘quv markazi</option>
            <option value="university">Universitet</option>
            <option value="bookstore">Kitob do‘koni</option>
            <option value="coworking">Kovorking</option>
            <option value="study_cafe">Study Cafe</option>
            <option value="other">Boshqa maskan</option>
          </Select>
          <Select value={district} onChange={(e) => setDistrict(e.target.value)}>
            {TASHKENT_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Manzil (ko‘cha, uy)"
            required
          />
          <Input
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="Latitude (41.3111)"
            required
          />
          <Input
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="Longitude (69.2797)"
            required
          />
          <Select
            value={freeOrPaid}
            onChange={(e) => setFreeOrPaid(e.target.value as "free" | "paid" | "hybrid")}
          >
            <option value="free">Bepul</option>
            <option value="paid">Pullik</option>
            <option value="hybrid">Aralash</option>
          </Select>
          <label className="flex items-center gap-2 text-sm px-2">
            <input
              type="checkbox"
              checked={wifi}
              onChange={(e) => setWifi(e.target.checked)}
              className="h-4 w-4"
            />
            <span>Wi-Fi mavjud</span>
          </label>
          <div className="sm:col-span-2">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qisqacha tavsif..."
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">Katalogga qo‘shish</Button>
          </div>
        </form>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground mb-3">
          Barcha obyektlar ({places.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Nomi</th>
                <th className="py-2 pr-3">Tuman</th>
                <th className="py-2 pr-3">Kategoriya</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Manba</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {places.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3 font-semibold text-foreground">{p.name}</td>
                  <td className="py-2.5 pr-3">{p.district}</td>
                  <td className="py-2.5 pr-3">{p.category}</td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={p.verificationStatus === "active_partner" ? "success" : "outline"}>
                      {p.verificationStatus}
                    </Badge>
                  </td>
                  <td className="py-2.5 text-muted-foreground">{p.isDemo ? "DEMO" : "ACTUAL"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function AdminVerificationClient({ initialPlaces }: { initialPlaces: Place[] }) {
  const { pushToast } = useApp();
  const [places, setPlaces] = useState(initialPlaces);
  const [search, setSearch] = useState("");
  const [loiConfirmedIds, setLoiConfirmedIds] = useState<Record<string, boolean>>({});

  const filtered = places.filter((p) =>
    `${p.name} ${p.district} ${p.verificationStatus}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpdateStatus = async (
    placeId: string,
    verificationStatus: VerificationStatus,
    partnerStatus: PartnerStatus
  ) => {
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify_place",
        placeId,
        verificationStatus,
        partnerStatus,
        loiVerified: Boolean(loiConfirmedIds[placeId]),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Yangilanmadi", description: data.error, variant: "error" });
      return;
    }
    setPlaces((prev) => prev.map((p) => (p.id === placeId ? data.place : p)));
    pushToast({ title: "Tasdiqlash holati yangilandi", variant: "success" });
  };

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> Obyektlarni tasdiqlash (Verification)
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Haqiqiy kelishuvsiz Active Partner statusini bermang ({filtered.length} ta obyekt).
          </p>
        </div>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nomi yoki tuman bo‘yicha qidirish..."
          className="w-full sm:w-64"
        />
      </div>

      <div className="space-y-2.5">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
          >
            <div>
              <p className="text-sm font-bold text-foreground">{p.name}</p>
              <p className="text-xs text-muted-foreground">
                {p.district} • {p.verificationStatus} • Partner: {p.partnerStatus}
              </p>
              {!p.organizationId && (
                <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(loiConfirmedIds[p.id])}
                    onChange={(e) =>
                      setLoiConfirmedIds((prev) => ({ ...prev, [p.id]: e.target.checked }))
                    }
                    className="h-3.5 w-3.5"
                  />
                  <span>LOI / Pilot kelishuvi tasdiqlandi</span>
                </label>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleUpdateStatus(p.id, "verified", p.partnerStatus)}
              >
                Verified
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => handleUpdateStatus(p.id, "active_partner", "active_partner")}
              >
                Active Partner
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleUpdateStatus(p.id, "listed", "none")}
              >
                Listed
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => handleUpdateStatus(p.id, "suspended", "none")}
              >
                Suspend
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function AdminPartnersClient({
  initialApplications,
}: {
  initialApplications: PartnerApplication[];
}) {
  const { pushToast } = useApp();
  const [applications, setApplications] = useState(initialApplications);
  const [loiFlags, setLoiFlags] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(initialApplications.map((a) => [a.id, a.loiSigned]))
  );

  const handleReview = async (applicationId: string, status: PartnerApplication["status"]) => {
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "review_partner_app",
        applicationId,
        status,
        loiSigned: Boolean(loiFlags[applicationId]),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Tasdiqlanmadi", description: data.error, variant: "error" });
      return;
    }
    setApplications((prev) => prev.map((a) => (a.id === applicationId ? data.application : a)));
    pushToast({ title: "Hamkorlik arizasi yangilandi", variant: "success" });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-foreground">
        Hamkorlik arizalari ({applications.length})
      </h1>
      {applications.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">
          Hozircha yangi hamkorlik arizasi yo‘q. `/partners/join` orqali ariza yuborish mumkin.
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge>{app.status}</Badge>
                  {app.loiSigned && <Badge variant="success">LOI Imzolangan</Badge>}
                </div>
                <span className="text-xs text-muted-foreground">
                  Filiallar: {app.branchesCount}
                </span>
              </div>
              <div>
                <h2 className="font-bold text-foreground">{app.organizationName}</h2>
                <p className="text-xs text-muted-foreground">
                  {app.category} • Mas’ul: {app.contactPerson} ({app.contactInfo}) •{" "}
                  {app.partnershipType}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(loiFlags[app.id])}
                    onChange={(e) =>
                      setLoiFlags((prev) => ({ ...prev, [app.id]: e.target.checked }))
                    }
                    className="h-4 w-4"
                  />
                  <span>LOI / Pilot kelishuvi qayd etildi</span>
                </label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleReview(app.id, "reviewing")}
                  >
                    Ko‘rib chiqish
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleReview(app.id, "approved")}
                  >
                    Tasdiqlash
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleReview(app.id, "rejected")}
                  >
                    Rad etish
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const SAMPLE_IMPORT_CSV = `name,branch_name,category,district,address,latitude,longitude,phone,website,free_or_paid,wifi,power_outlets,data_source_url,description
"Yangi Chilonzor Kutubxonasi","1-filial",library,Chilonzor,"Chilonzor 9-mavze, 22",41.2788,69.2112,"+998712009911","https://example.uz",free,true,true,"https://example.uz/open","Abituriyentlar uchun bepul o'qish zali"`;

export function AdminImportClient({ initialBatches }: { initialBatches: ImportBatchRecord[] }) {
  const { pushToast } = useApp();
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const [rawInput, setRawInput] = useState(SAMPLE_IMPORT_CSV);
  const [sourceLabel, setSourceLabel] = useState("Ochiq manba importi");
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [mergeRowNumbers, setMergeRowNumbers] = useState<number[]>([]);
  const [preview, setPreview] = useState<CsvImportPreviewResult | null>(null);
  const [batches, setBatches] = useState(initialBatches);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawInput(text);
    setFormat(file.name.endsWith(".json") ? "json" : "csv");
  };

  const handlePreview = async () => {
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "preview",
        format,
        rawInput,
        targetScope: "demo",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Tekshirish xatosi", description: data.error, variant: "error" });
      return;
    }
    setPreview(data.preview);
  };

  const handleCommit = async () => {
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "commit",
        format,
        rawInput,
        filename: `import.${format}`,
        sourceLabel,
        skipDuplicates,
        mergeRowNumbers,
        targetScope: "demo",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Import amalga oshmadi", description: data.error, variant: "error" });
      return;
    }
    setBatches((prev) => [data.batch, ...prev]);
    setPreview(data.preview);
    setMergeRowNumbers([]);
    pushToast({
      title: `${data.importedCount} ta import, ${data.mergedCount ?? 0} ta merge qilindi`,
      description: `Noto‘g‘ri qatorlar: ${data.preview.invalidRows.length}`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-foreground flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" /> Ommaviy CSV / JSON Import
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Validatsiya, dublikat aniqlash va manbani kuzatish (xato qatorlar jim o‘chirilmaydi).
            </p>
          </div>
          <a
            href="/api/admin/import"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Download className="h-4 w-4" /> CSV Shablon yuklab olish
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Select value={format} onChange={(e) => setFormat(e.target.value as "csv" | "json")}>
            <option value="csv">CSV formati</option>
            <option value="json">JSON formati</option>
          </Select>
          <Input
            value={sourceLabel}
            onChange={(e) => setSourceLabel(e.target.value)}
            placeholder="Ma’lumot manbasi"
          />
          <label className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold cursor-pointer hover:bg-muted">
            <Upload className="h-4 w-4" /> Fayl tanlash (.csv / .json)
            <input type="file" accept=".csv,.json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <Textarea
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          className="min-h-40 font-mono text-xs"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={skipDuplicates}
              onChange={(e) => setSkipDuplicates(e.target.checked)}
              className="h-4 w-4"
            />
            <span>Dublikat deb topilgan qatorlarni o‘tkazib yuborish (Manual Merge himoyasi)</span>
          </label>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handlePreview}>
              Oldindan tekshirish (Preview)
            </Button>
            <Button type="button" onClick={handleCommit}>
              Importni tasdiqlash
            </Button>
          </div>
        </div>
      </Card>

      {preview && (
        <Card className="p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground">Import tahlili</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
            <div className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted-foreground">Jami qator</p>
              <p className="text-xl font-bold">{preview.totalRows}</p>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted-foreground">To‘g‘ri qatorlar</p>
              <p className="text-xl font-bold text-emerald-600">{preview.validRows.length}</p>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted-foreground">Xato qatorlar</p>
              <p className="text-xl font-bold text-red-600">{preview.invalidRows.length}</p>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted-foreground">Dublikatlar</p>
              <p className="text-xl font-bold text-amber-600">{preview.duplicates.length}</p>
            </div>
          </div>

          {preview.invalidRows.length > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs space-y-1">
              <p className="font-bold text-red-700 dark:text-red-300">Xato qatorlar tafsiloti:</p>
              {preview.invalidRows.map((inv) => (
                <p key={inv.rowNumber}>
                  #{inv.rowNumber}: {inv.errors.join("; ")}
                </p>
              ))}
            </div>
          )}

          {preview.duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-2">
              <p className="font-bold text-amber-700 dark:text-amber-300">
                Aniqlangan dublikat nomzodlari (Manual Merge yoki Skip):
              </p>
              {preview.duplicates.map((dup) => (
                <div key={dup.rowNumber} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Qator #{dup.rowNumber} ({dup.incomingName}) ↔ {dup.matchedPlaceName} ({dup.reason})
                  </span>
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mergeRowNumbers.includes(dup.rowNumber)}
                      onChange={(e) =>
                        setMergeRowNumbers((prev) =>
                          e.target.checked
                            ? [...prev, dup.rowNumber]
                            : prev.filter((r) => r !== dup.rowNumber)
                        )
                      }
                      className="h-3.5 w-3.5"
                    />
                    <span>Mavjudiga birlashtirish (Manual Merge)</span>
                  </label>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {batches.length > 0 && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground mb-3">Import tarixi</h2>
          <div className="space-y-2 text-xs">
            {batches.map((b) => (
              <div key={b.id} className="flex justify-between rounded-xl border border-border p-3">
                <span>
                  <strong>{b.filename}</strong> ({b.sourceLabel})
                </span>
                <span>
                  Import: {b.importedCount} / {b.totalRows} • Dublikat: {b.duplicateCount} • Xato:{" "}
                  {b.invalidCount}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function AdminSettingsClient({ initialSettings }: { initialSettings: SystemSettings }) {
  const { pushToast } = useApp();
  const [freshnessMinutes, setFreshnessMinutes] = useState(initialSettings.freshnessMinutes);
  const [agingMinutes, setAgingMinutes] = useState(initialSettings.agingMinutes);
  const [allowCommunity, setAllowCommunity] = useState(initialSettings.allowCommunityReporting);
  const [rateLimit, setRateLimit] = useState(initialSettings.communityRateLimitMinutes);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_settings",
        freshnessMinutes,
        agingMinutes,
        allowCommunityReporting: allowCommunity,
        communityRateLimitMinutes: rateLimit,
      }),
    });
    if (res.ok) {
      pushToast({ title: "Tizim parametrlari saqlandi", variant: "success" });
    }
  };

  return (
    <Card className="p-5 sm:p-6 max-w-xl">
      <h1 className="text-xl font-extrabold text-foreground">Bandlik va Platforma sozlamalari</h1>
      <form onSubmit={handleSave} className="mt-4 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">
            Yangi (Fresh) bandlik chegarasi (daqiqa)
          </label>
          <Input
            type="number"
            min={1}
            max={120}
            value={freshnessMinutes}
            onChange={(e) => setFreshnessMinutes(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">
            Eskirayotgan (Aging) chegarasi (daqiqa)
          </label>
          <Input
            type="number"
            min={5}
            max={360}
            value={agingMinutes}
            onChange={(e) => setAgingMinutes(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">
            Jamoatchilik report rate-limit (daqiqa)
          </label>
          <Input
            type="number"
            min={1}
            max={120}
            value={rateLimit}
            onChange={(e) => setRateLimit(Number(e.target.value))}
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={allowCommunity}
            onChange={(e) => setAllowCommunity(e.target.checked)}
            className="h-4 w-4"
          />
          <span>Jamoatchilik bandlik reportlariga ruxsat berish</span>
        </label>
        <Button type="submit">Saqlash</Button>
      </form>
    </Card>
  );
}
