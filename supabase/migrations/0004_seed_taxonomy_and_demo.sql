-- ============================================================================
-- ILMJOY MVP — 0004 Seed Taxonomy, Business Model Scenarios & Default Settings
-- Note: Demo venues are isolated with is_demo = TRUE and never presented as
-- confirmed real partnerships.
-- ============================================================================

INSERT INTO public.place_categories (id, slug, name_uz, name_ru, name_en, description_uz, sort_order)
VALUES
  ('library', 'kutubxonalar', 'Kutubxonalar', 'Библиотеки', 'Libraries', 'Davlat, jamoat, mahalla, ilmiy va xalqaro kutubxonalar', 1),
  ('education_center', 'oquv-markazlari', 'O‘quv markazlari', 'Учебные центры', 'Education Centers', 'IELTS, SAT, CEFR, IT, matematika va abituriyent markazlari', 2),
  ('university', 'universitetlar', 'Universitetlar', 'Университеты', 'Universities', 'OTM kutubxonalari, Study Zonalar va Campus Guest Pass', 3),
  ('bookstore', 'kitob-dokonlari', 'Kitob do‘konlari', 'Книжные магазины', 'Bookstores', 'Yirik va mustaqil kitob do‘konlari hamda nashriyot nuqtalari', 4),
  ('coworking', 'kovorkinglar', 'Kovorkinglar', 'Коворкинги', 'Coworking', 'Individual ish joylari, open space va uchrashuv xonalari', 5),
  ('study_cafe', 'study-cafe', 'Study Cafe', 'Study Cafe', 'Study Cafes', 'Kitob o‘qish va noutbukda tinch ishlash mumkin bo‘lgan kafelar', 6),
  ('other', 'boshqa-maskanlar', 'Boshqa bilim maskanlari', 'Другие пространства', 'Other Spaces', 'Yoshlar, madaniyat, innovatsiya va texnologiya markazlari', 7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.system_settings (id, freshness_minutes, aging_minutes, allow_community_reporting, community_rate_limit_minutes)
VALUES (1, 15, 60, TRUE, 15)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.business_model_scenarios (id, label, parameters)
VALUES
  (
    'conservative',
    'Conservative (Ehtiyotkor)',
    '{
      "activeUsers": 3500,
      "payingPartners": 18,
      "averageSubscriptionPriceUzs": 450000,
      "paidBookings": 420,
      "averageBookingValueUzs": 35000,
      "commissionRatePercent": 10,
      "convertedLeads": 35,
      "revenuePerConvertedLeadUzs": 180000,
      "qualifiedLeads": 120,
      "revenuePerQualifiedLeadUzs": 45000,
      "leadBillingMode": "per_converted_lead",
      "newCustomersInPeriod": 6,
      "marketingCostUzs": 8000000,
      "infrastructureCostUzs": 2500000,
      "operatingCostUzs": 14000000,
      "monthlyChurnPercent": 6,
      "startingCashBalanceUzs": 180000000
    }'::jsonb
  ),
  (
    'base',
    'Base (Asosiy Pilot)',
    '{
      "activeUsers": 12000,
      "payingPartners": 48,
      "averageSubscriptionPriceUzs": 600000,
      "paidBookings": 1400,
      "averageBookingValueUzs": 40000,
      "commissionRatePercent": 12,
      "convertedLeads": 110,
      "revenuePerConvertedLeadUzs": 220000,
      "qualifiedLeads": 360,
      "revenuePerQualifiedLeadUzs": 55000,
      "leadBillingMode": "per_converted_lead",
      "newCustomersInPeriod": 14,
      "marketingCostUzs": 15000000,
      "infrastructureCostUzs": 4500000,
      "operatingCostUzs": 28000000,
      "monthlyChurnPercent": 4.5,
      "startingCashBalanceUzs": 320000000
    }'::jsonb
  ),
  (
    'optimistic',
    'Optimistic (Kengayish)',
    '{
      "activeUsers": 35000,
      "payingPartners": 135,
      "averageSubscriptionPriceUzs": 750000,
      "paidBookings": 4500,
      "averageBookingValueUzs": 45000,
      "commissionRatePercent": 14,
      "convertedLeads": 320,
      "revenuePerConvertedLeadUzs": 250000,
      "qualifiedLeads": 950,
      "revenuePerQualifiedLeadUzs": 65000,
      "leadBillingMode": "per_converted_lead",
      "newCustomersInPeriod": 32,
      "marketingCostUzs": 28000000,
      "infrastructureCostUzs": 9500000,
      "operatingCostUzs": 52000000,
      "monthlyChurnPercent": 3,
      "startingCashBalanceUzs": 600000000
    }'::jsonb
  )
ON CONFLICT (id) DO NOTHING;
