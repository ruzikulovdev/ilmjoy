# Deployment Guide — GitHub, Supabase, Telegram & Vercel

## 1. Local Development (Zero Credentials)
```bash
npm install
npm run dev
```
Supabase o‘zgaruvchilari bo‘sh bo‘lsa, platforma avtomatik izolyatsiyalangan Demo Store rejimida ishga tushadi.

## 2. Supabase Setup
1. Yangi Supabase loyiha yarating (iloji bo‘lsa ma’lumotlarni saqlash qonunchiligiga mos yaqin mintaqa tanlang).
2. SQL Editor yoki Supabase CLI orqali `supabase/migrations/` ichidagi fayllarni tartib bilan ishga tushiring:
   - `0001_core_schema.sql`
   - `0002_indexes_and_constraints.sql`
   - `0003_rls_and_atomic_functions.sql`
   - `0004_seed_taxonomy_and_demo.sql`
3. `.env.local` fayliga quyidagilarni kiriting (`.env` ni GitHub ga yuklamang!):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (faqat serverda!)
   - `QR_SIGNING_SECRET` (kamida 32 belgili tasodifiy kalit)

## 3. Telegram Bot & Mini App Setup
1. `@BotFather` orqali yangi bot yarating va `TELEGRAM_BOT_TOKEN` oling.
2. Kuchli tasodifiy `TELEGRAM_WEBHOOK_SECRET` yarating.
3. Webhookni ulang:
```bash
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://YOUR_DOMAIN/api/telegram/webhook","secret_token":"YOUR_WEBHOOK_SECRET"}'
```
4. `@BotFather` → `/setmenubutton` orqali Mini App URL sifatida `https://YOUR_DOMAIN` ni ko‘rsating.
5. Tasdiqlangan hamkor xodim Telegram ID larini `TELEGRAM_PARTNER_STAFF_IDS` ga qo‘shing (`/occupancy` buyrug‘i uchun).

## 4. Vercel Deployment
1. Loyihani GitHub repozitoriyasiga push qiling.
2. Vercel da loyihani import qiling va `.env.example` dagi barcha production environment o‘zgaruvchilarini kiriting (`NEXT_PUBLIC_DEMO_MODE=false` production uchun).
3. Build komandasi: `npm run build`.

## 5. Uzbekistan Personal Data Compliance Reminder
Production ishga tushirishdan oldin O‘zbekiston Respublikasining **"Shaxsga doir ma’lumotlar to‘g‘risida"**gi Qonuni (O‘RQ-547, jumladan 27¹-modda — O‘zbekiston fuqarolarining shaxsga doir ma’lumotlarini mamlakat hududidagi texnik vositalarda qayta ishlash va saqlash talablari) yurist bilan tekshirilishi shart. Tekshiruv yakunlanmaguncha haqiqiy fuqarolarning shaxsiy ma’lumotlarini xorijiy infratuzilmaga joylashtirmang.
