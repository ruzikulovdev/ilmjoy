# Product Requirements Document — ILMJOY MVP

## 1. Vision & Mission
- **Mission:** Odamlarga bilim olish, kitob o‘qish, dars qilish va ishlash uchun qulay maskanni topish, uning bandligini bilish va foydalanish imkoniyatini yaratish.
- **Tagline:** *"Bilim olish uchun joy toping."*
- **Core Competitive Advantage:** Ta’lim maskanlarini topishdan boshlab, ulardan haqiqiy foydalanishgacha (QR Check-in / Check-out) bo‘lgan jarayonni raqamlashtirish.

## 2. Target Segments
1. **B2C:** Talabalar, abituriyentlar, kitobxonlar, frilanserlar.
2. **B2B:** Kutubxonalar, universitetlar, o‘quv markazlari, kovorkinglar, kitob do‘konlari, study kafelar.
3. **Investors:** Toshkent infratuzilma qamrovi, traction va unit-economics shaffofligi.

## 3. Categories & Multi-Service Modeling
Platforma 7 ta asosiy kategoriyani qo‘llab-quvvatlaydi (`library`, `university`, `bookstore`, `education_center`, `coworking`, `study_cafe`, `other`). Bir obyekt bir nechta xizmatlarga ega bo‘lishi mumkin (masalan, kitob do‘koni ichidagi mutolaa burchagi bitta `place` va bir nechta `place_services` sifatida saqlanadi).

## 4. MVP Priority Matrix
- **P0 (Implemented & End-to-End):** Demo/Auth sessiya, katalog va qidiruv, 7 kategoriya, MapLibre interaktiv xarita, maskan profili, real-time bandlik (freshness + source), atomar bron, imzolangan QR Study Pass, Hamkor paneli (1-bosish bandlik + QR scanner), Super Admin panel + CSV/JSON import, Waitlist, Investor dashboard.
- **P1 (Implemented in MVP):** Telegram Mini App + Webhook router, University Guest Pass, O‘quv markazlari kurslar / Trial Lesson / Mock Exam / Consented Leads, 30 kun — 30 maskan kvotalari, Kitob do‘konlari katalog va mavjudlik so‘rovi, Investor Unit Economics kalkulyatori, UZ/RU/EN lokalizatsiya.
- **P2 (Roadmap):** Haqiqiy to‘lov tizimlari (Payme/Click), Turniket/IoT/FaceID sensor adapterlari, Pro obuna, AI tavsiyalar.
