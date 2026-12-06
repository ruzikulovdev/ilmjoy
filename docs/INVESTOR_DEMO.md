# Investor Demo Guide — ILMJOY

## Data Integrity Principles
Investor Dashboard (`/investor`) to‘rtta ma’lumot toifasini qat’iy ajratadi:
1. **ACTUAL:** Haqiqiy Waitlist ro‘yxati, hamkorlik arizalari va admin tasdiqlagan haqiqiy obyektlar (haqiqiy traction bo‘lmasa halol `0` ko‘rsatiladi).
2. **DEMO:** Interaktiv Demo rejimida yaratilgan bronlar, check-inlar va tashriflar (investor oldida jonli namoyish paytida real vaqtda o‘zgaradi).
3. **FORECAST:** Conservative, Base va Optimistic ssenariylar asosidagi Unit Economics hisob-kitoblari.
4. **TARGET:** Toshkent bo‘yicha 850 ta obyektlik uzoq muddatli katalog maqsadi.

## Investor Demo Flow
1. `/waitlist` da haqiqiy Waitlist yozuvini kiriting → `/investor` da **ACTUAL Waitlist** soni 1 taga oshganini ko‘rsating.
2. `/places/markaziy-mutolaa-zali-demo` da joy bron qiling → `/partner/scanner` da Check-in qiling → `/investor` da **DEMO Bookings / Active Check-ins** jonli oshganini ko‘rsating.
3. `/investor/unit-economics` da `Conservative`, `Base`, `Optimistic` ssenariylari orasida almashing va SaaS obuna, komissiya, hamda lead-gen parametrlarini o‘zgartiring.
