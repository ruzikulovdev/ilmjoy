# Test Report — ILMJOY MVP

> Ushbu hisobot **2026-12-07** (`Asia/Tashkent`) holatiga ko‘ra lokal `Node.js v24.23.0` + `Next.js 16.5.0` muhitida haqiqiy bajarilgan tekshiruvlar natijalarini aks ettiradi.

---

## 1. Tekshiruvlar Xulosasi

| Tekshiruv turi | Buyruq | Natija | Tafsilot |
|---|---|---|---|
| **ESLint** | `npm run lint` | **Passed (0 xato, 0 ogohlantirish)** | `eslint-config-next` (core-web-vitals + TypeScript) |
| **TypeScript** | `npm run typecheck` | **Passed (0 xato)** | `tsc --noEmit` strict mode |
| **Unit & Integration** | `npm run test` | **Passed (22 / 22 test, 6 ta fayl)** | Vitest v5.1.2 |
| **Production Build** | `npm run build` | **Passed** | `next build` (Turbopack, 24/24 statik + barcha dinamik/API route) |
| **E2E & Responsive** | `npm run test:e2e` | **Passed (2 / 2 suite)** | Playwright + Chrome (`360, 390, 768, 1024, 1440 px`) |
| **Lighthouse (Mobile)** | `lighthouse http://127.0.0.1:3000` | **A11y 100 · BP 100 · SEO 100 · Perf 67** | `FCP: 0.9 s`, `LCP: 0.9 s`, `CLS: 0`, `TBT: 4,640 ms` |

---

## 2. Unit, Integration va Security Testlari (`npm run test`)

| Test fayli | Testlar soni | Qamrab olingan tekshiruvlar |
|---|---:|---|
| `tests/unit/occupancy.test.ts` | 4 | Fresh (`≤15m`), Aging (`15–60m`), Stale (`>60m` → `unknown`), admin chegaralari, `capacityVerified` va `null` seat himoyasi |
| `tests/unit/booking-engine.test.ts` | 3 | Vaqt kesishuvi, `maxDurationMinutes`, `30 kun — 30 maskan` kvota shartlari (`newUsersOnly`, `timeWindow`, limit) |
| `tests/unit/qr-token.test.ts` | 2 | HMAC-SHA256 imzo va tekshiruv, PII yo‘qligi, muddati o‘tgan va buzilgan tokenni rad etish |
| `tests/unit/permissions.test.ts` | 3 | Guest cheklovi, Hamkor cross-tenant (`organizationId`) izolyatsiyasi, Investor PII blokirovkasi, Demo Admin production blokirovkasi |
| `tests/unit/unit-economics.test.ts` | 2 | GMV vs Net Revenue ajratilishi, bir ariza ikki marta hisoblanmasligi, `churn = 0` da LTV `N/A` qaytishi |
| `tests/integration/store-booking-security.test.ts` | 8 | To‘liq Booking → QR Check-in → Check-out → Investor oqimi; bir vaqtda oxirgi o‘rinni bron qilish (concurrency lock); cross-tenant va expired QR bloki; takroriy QR (screenshot replay) bloki; Waitlist dublikat bloki; voyaga yetmaganlar uchun vasiy roziligi; CSV import validatsiya, dublikat, manual merge va rate limit; `no_show` va LOI majburiyati; Telegram `initData` HMAC-SHA256 |

---

## 3. Brauzer E2E va Responsiv Tekshiruv (`npm run test:e2e`)

- **Responsiv ekranlar (`360px`, `390px`, `768px`, `1024px`, `1440px`):** barcha o‘lchamlarda gorizontal overflow yo‘q (`scrollWidth <= innerWidth + 2`), konsol/sahifa xatolari `0`.
- **Dark Mode:** `<html>` ga `.dark` klassi qo‘llanishi va rang tokenlari tekshirildi.
- **End-to-End Ssenariy:**
  1. `/demo` da demo holatini tiklash (`reset_demo`).
  2. `/map` da Toshkent interaktiv xaritasi (MapLibre GL JS + OpenFreeMap + worker + klasterlash + `Yonma-yon / Ro‘yxat` almashtirish).
  3. `/places/markaziy-mutolaa-zali-demo` da sana/vaqt tanlab atomar bron va QR Study Pass yaratish.
  4. `390px` mobil o‘lchamda `/passes` da Study Pass ko‘rinishi.
  5. `Partner Admin` roliga o‘tish, `/partner` da 1-bosish bilan bandlikni `O‘RTACHA` ga o‘zgartirish, QR Check-in tasdiqlash (`Bugungi tashriflar: 1`, `Faol tashrifchilar: 1`).
  6. `Investor` roliga o‘tish, `/investor` va `/investor/unit-economics` tekshiruvi.
  7. `Guest` roliga o‘tib `/admin` ga ruxsatsiz kirish bloklanishini tekshirish.
  8. `User` rolida bronni bekor qilish (`cancelled`), qo‘shimcha MVP sahifalarini (`/explore`, `/offers`, `/bookstores`, `/education-centers`, `/universities`, `/study-pass`, `/waitlist`, `/partners/join`, `/profile`) va `UZ → EN → UZ` til almashtirishini tekshirish.

---

## 4. Lighthouse Natijasi va Izohi (`http://127.0.0.1:3000`)

- **Accessibility:** **100 / 100**
- **Best Practices:** **100 / 100**
- **SEO:** **100 / 100**
- **Performance:** **67 / 100** (`FCP: 0.9 s`, `LCP: 0.9 s`, `CLS: 0`, `Speed Index: 4.4 s`, `TBT: 4,640 ms`)
  - *Sabab:* `FCP`, `LCP` va `CLS` ko‘rsatkichlari yuqori darajada bo‘lsa-da, Lighthouse mobil rejimining `4x CPU` cheklovi ostida Next.js React 19 klient gidratsiyasi hamda bosh sahifaga seriyalangan 28 ta demo maskan ma’lumoti (`HomeClient`) Total Blocking Time (`TBT`) qiymatini oshiradi. Keyingi bosqichda bosh sahifa uchun faqat qisqartirilgan DTO va server-side filtrlash bilan `TBT` ni yanada pasaytirish mumkin.
