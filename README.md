# ILMJOY — Education Infrastructure Marketplace (MVP)

> **Vaqtinchalik brend nomi:** `ILMJOY` (barcha brend nomlari, shior, rang palitrasi va logotiplar [`src/config/brand.ts`](src/config/brand.ts) orqali boshqariladi).  
> **Asosiy shior:** *"Bilim olish uchun joy toping."*

ILMJOY — O‘zbekiston (Toshkent shahrining barcha 12 tumanidan boshlanadigan) kutubxonalar, universitetlar, o‘quv markazlari, kovorkinglar, kitob do‘konlari va study kafelarni yagona raqamli ekotizimga birlashtiruvchi MVP platforma.

---

## Tezkor Ishga Tushirish (Lokal)

Platforma **Supabase credentials bo‘lmagan holatda ham** izolyatsiyalangan Demo Store orqali to‘liq ishlaydi.

```bash
npm install
npm run dev
```

Brauzerda oching: `http://localhost:3000`

### Asosiy Buyruqlar

```bash
npm run dev         # Lokal Next.js (Turbopack) serverini ishga tushirish
npm run build       # Production build yaratish
npm run start       # Production serverni ishga tushirish
npm run lint        # ESLint tekshiruvi
npm run typecheck   # TypeScript qat'iy tip tekshiruvi
npm run test        # Vitest unit, integration va security testlari
npm run test:e2e    # Playwright end-to-end va responsiv brauzer testlari
```

---

## Modullar

1. **User Application (`/`, `/explore`, `/map`, `/places/[slug]`, `/passes`, `/offers`, `/bookstores`, `/education-centers`, `/universities`)**
   - Toshkent bo‘yicha qidiruv, 7 kategoriya, 6 tezkor filtr, MapLibre GL JS + OpenFreeMap (OSM) interaktiv xarita va klasterlash.
   - Atomar joy bron qilish, Apple Wallet ilhomidagi HMAC-imzolangan QR Study Pass, 30 kun — 30 maskan dasturi, University Guest Pass va sinov darslariga yozilish.
2. **Partner Dashboard (`/partner/*`)**
   - 1 bosishda bandlikni yangilash (`BO‘SH | O‘RTACHA | TO‘LA`), QR Study Pass Scanner (Check-in / Check-out), bronlar, rozilik asosidagi leadlar va analitika.
3. **Super Admin Panel (`/admin/*`)**
   - Obyekt qo‘shish, tasdiqlash (`draft -> listed -> verified -> active_partner`), CSV/JSON ommaviy import (shablon, validatsiya, dublikat aniqlash), audit loglar va tizim sozlamalari.
4. **Investor Dashboard (`/investor/*`)**
   - `ACTUAL`, `DEMO`, `FORECAST` va `TARGET` ko‘rsatkichlarining qat’iy ajratilishi, 12 tuman bozor qamrovi, 850 ta katalog maqsadi va interaktiv Unit Economics kalkulyatori.
5. **Telegram Mini App & Bot (`/api/telegram/auth`, `/api/telegram/webhook`)**
   - Rasmiy `initData` HMAC-SHA256 tekshiruvi va `/start`, `/places`, `/pass`, `/bookings`, `/help`, `/occupancy` buyruqlari.

---

## Hujjatlar Xaritasi

- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [MVP Roadmap](docs/MVP_ROADMAP.md)
- [Demo Guide](docs/DEMO_GUIDE.md)
- [Deployment, Supabase & Telegram Setup](docs/DEPLOYMENT.md)
- [Security & Privacy](docs/SECURITY.md)
- [Data Sources](docs/DATA_SOURCES.md)
- [Investor Demo Guide](docs/INVESTOR_DEMO.md)
- [Test Report](docs/TEST_REPORT.md)
- [Known Limitations](docs/KNOWN_LIMITATIONS.md)
