-- ============================================================================
-- ILMJOY MVP — 0001 Core Relational Database Schema (PostgreSQL / Supabase)
-- Covers all 33 core domain tables + operational settings & import batches.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. users (application identity linked to auth.users when Supabase Auth is active)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  telegram_id BIGINT UNIQUE,
  role TEXT NOT NULL DEFAULT 'user'
    CHECK (role IN ('guest', 'user', 'partner_staff', 'partner_admin', 'super_admin', 'investor')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  phone TEXT,
  city TEXT NOT NULL DEFAULT 'Toshkent',
  district TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'uz' CHECK (preferred_locale IN ('uz', 'ru', 'en')),
  birth_year INTEGER,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_url TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. organizations
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  partner_status TEXT NOT NULL DEFAULT 'none'
    CHECK (partner_status IN ('none', 'pilot', 'active_partner')),
  loi_signed BOOLEAN NOT NULL DEFAULT FALSE,
  contact_phone TEXT,
  contact_telegram TEXT,
  website TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. organization_members
CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL CHECK (member_role IN ('partner_staff', 'partner_admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

-- 5. place_categories
CREATE TABLE IF NOT EXISTS public.place_categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_uz TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_uz TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 6. places
CREATE TABLE IF NOT EXISTS public.places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  branch_name TEXT,
  category TEXT NOT NULL REFERENCES public.place_categories(id),
  secondary_categories TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT 'O‘zbekiston',
  city TEXT NOT NULL DEFAULT 'Toshkent',
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  phone TEXT,
  website TEXT,
  telegram TEXT,
  instagram TEXT,
  opening_hours JSONB NOT NULL DEFAULT '[]'::jsonb,
  public_access BOOLEAN,
  membership_requirement TEXT,
  age_restriction TEXT,
  free_or_paid TEXT NOT NULL DEFAULT 'unknown'
    CHECK (free_or_paid IN ('free', 'paid', 'hybrid', 'unknown')),
  price NUMERIC(12, 2),
  currency TEXT NOT NULL DEFAULT 'UZS',
  total_capacity INTEGER CHECK (total_capacity IS NULL OR total_capacity >= 0),
  bookable_capacity INTEGER CHECK (bookable_capacity IS NULL OR bookable_capacity >= 0),
  available_seats INTEGER CHECK (available_seats IS NULL OR available_seats >= 0),
  capacity_verified BOOLEAN NOT NULL DEFAULT FALSE,
  occupancy_status TEXT NOT NULL DEFAULT 'unknown'
    CHECK (occupancy_status IN ('empty', 'moderate', 'full', 'unknown')),
  occupancy_source TEXT NOT NULL DEFAULT 'unknown'
    CHECK (occupancy_source IN ('partner', 'community', 'checkin', 'unknown')),
  last_occupancy_update TIMESTAMPTZ,
  wifi_availability BOOLEAN,
  power_outlets BOOLEAN,
  air_conditioning BOOLEAN,
  quiet_zone BOOLEAN,
  laptop_friendly BOOLEAN,
  group_rooms BOOLEAN,
  parking BOOLEAN,
  accessibility BOOLEAN,
  food_and_drinks_policy TEXT,
  qr_pass_supported BOOLEAN NOT NULL DEFAULT FALSE,
  booking_supported BOOLEAN NOT NULL DEFAULT FALSE,
  partner_status TEXT NOT NULL DEFAULT 'none'
    CHECK (partner_status IN ('none', 'pilot', 'active_partner')),
  verification_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (verification_status IN ('draft', 'listed', 'verified', 'active_partner', 'suspended', 'archived')),
  data_source_url TEXT,
  last_verified_date DATE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. place_services
CREATE TABLE IF NOT EXISTS public.place_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  service_category TEXT NOT NULL,
  description TEXT,
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  price NUMERIC(12, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. place_amenities
CREATE TABLE IF NOT EXISTS public.place_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  amenity_key TEXT NOT NULL,
  amenity_label TEXT NOT NULL,
  is_available BOOLEAN,
  notes TEXT,
  UNIQUE (place_id, amenity_key)
);

-- 9. place_photos
CREATE TABLE IF NOT EXISTS public.place_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. opening_hours
CREATE TABLE IF NOT EXISTS public.opening_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun')),
  open_time TIME,
  close_time TIME,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (place_id, day_of_week)
);

-- 11. access_rules
CREATE TABLE IF NOT EXISTS public.access_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  requires_pass BOOLEAN NOT NULL DEFAULT FALSE,
  min_age INTEGER
);

-- 12. occupancy_updates
CREATE TABLE IF NOT EXISTS public.occupancy_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('empty', 'moderate', 'full', 'unknown')),
  source TEXT NOT NULL CHECK (source IN ('partner', 'community', 'checkin', 'unknown')),
  updated_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  available_seats_reported INTEGER CHECK (available_seats_reported IS NULL OR available_seats_reported >= 0),
  note TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. bookable_spaces
CREATE TABLE IF NOT EXISTS public.bookable_spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  space_type TEXT NOT NULL CHECK (space_type IN ('desk', 'quiet_room', 'meeting_room', 'study_hall', 'campus_guest', 'trial_seat')),
  capacity INTEGER NOT NULL CHECK (capacity >= 1),
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  price_per_hour NUMERIC(12, 2),
  max_duration_minutes INTEGER NOT NULL DEFAULT 180 CHECK (max_duration_minutes >= 30),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. booking_slots
CREATE TABLE IF NOT EXISTS public.booking_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id UUID NOT NULL REFERENCES public.bookable_spaces(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_quota INTEGER NOT NULL CHECK (total_quota >= 1),
  booked_count INTEGER NOT NULL DEFAULT 0 CHECK (booked_count >= 0 AND booked_count <= total_quota),
  CHECK (end_time > start_time),
  UNIQUE (space_id, slot_date, start_time, end_time)
);

-- 15. partner_quotas (30 days - 30 places & guest quotas)
CREATE TABLE IF NOT EXISTS public.partner_quotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  program_tag TEXT NOT NULL CHECK (program_tag IN ('30_days_30_places', 'university_guest', 'partner_offer')),
  available_dates DATE[] NOT NULL DEFAULT '{}',
  daily_quota INTEGER NOT NULL CHECK (daily_quota >= 1),
  used_today INTEGER NOT NULL DEFAULT 0 CHECK (used_today >= 0),
  time_window TEXT NOT NULL DEFAULT '09:00-18:00',
  max_duration_minutes INTEGER NOT NULL DEFAULT 180,
  per_user_limit INTEGER NOT NULL DEFAULT 1,
  new_users_only BOOLEAN NOT NULL DEFAULT FALSE,
  cancellation_rule TEXT NOT NULL DEFAULT '',
  special_requirements TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  space_id UUID NOT NULL REFERENCES public.bookable_spaces(id) ON DELETE CASCADE,
  slot_id UUID REFERENCES public.booking_slots(id) ON DELETE SET NULL,
  quota_id UUID REFERENCES public.partner_quotas(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Tashkent',
  status TEXT NOT NULL DEFAULT 'confirmed'
    CHECK (status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'expired', 'no_show')),
  notes TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

-- 17. passes (ILMJOY Study Pass)
CREATE TABLE IF NOT EXISTS public.passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_code TEXT NOT NULL UNIQUE,
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL UNIQUE,
  qr_token_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'checked_in', 'used', 'expired', 'revoked')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

-- 18. check_ins
CREATE TABLE IF NOT EXISTS public.check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL UNIQUE REFERENCES public.passes(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  staff_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

-- 19. check_outs
CREATE TABLE IF NOT EXISTS public.check_outs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  check_in_id UUID NOT NULL UNIQUE REFERENCES public.check_ins(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  staff_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  checked_out_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

-- 20. favorites
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, place_id)
);

-- 21. reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  quietness_rating INTEGER NOT NULL CHECK (quietness_rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  verified_visit BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. partner_offers
CREATE TABLE IF NOT EXISTS public.partner_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  badge_text TEXT NOT NULL,
  valid_until DATE NOT NULL,
  requires_study_pass BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. courses
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  direction TEXT NOT NULL,
  duration_text TEXT NOT NULL,
  price NUMERIC(12, 2),
  price_verified BOOLEAN NOT NULL DEFAULT FALSE,
  format TEXT NOT NULL CHECK (format IN ('offline', 'hybrid', 'online')),
  branch_name TEXT NOT NULL,
  has_trial_lesson BOOLEAN NOT NULL DEFAULT FALSE,
  has_mock_exam BOOLEAN NOT NULL DEFAULT FALSE,
  next_mock_exam_date DATE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. trial_lessons
CREATE TABLE IF NOT EXISTS public.trial_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'attended', 'cancelled', 'no_show')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. consent_records
CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  subject_identifier TEXT NOT NULL,
  purpose TEXT NOT NULL,
  recipient_organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  consent_granted BOOLEAN NOT NULL,
  guardian_consent BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

-- 26. leads
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  consent_record_id UUID NOT NULL REFERENCES public.consent_records(id) ON DELETE RESTRICT,
  applicant_name TEXT NOT NULL,
  contact_value TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  lead_type TEXT NOT NULL CHECK (lead_type IN ('course_inquiry', 'trial_lesson', 'mock_exam', 'university_guest_pass')),
  consent_granted BOOLEAN NOT NULL CHECK (consent_granted = TRUE),
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  guardian_consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'trial_booked', 'attended', 'converted', 'rejected')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. waitlist
CREATE TABLE IF NOT EXISTS public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  contact_normalized TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL DEFAULT 'Toshkent',
  interest TEXT NOT NULL,
  consent_granted BOOLEAN NOT NULL CHECK (consent_granted = TRUE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 28. partner_applications
CREATE TABLE IF NOT EXISTS public.partner_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name TEXT NOT NULL,
  category TEXT NOT NULL,
  branches_count INTEGER NOT NULL CHECK (branches_count >= 1),
  contact_person TEXT NOT NULL,
  contact_info TEXT NOT NULL,
  partnership_type TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  loi_signed BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'reviewing', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 29. data_sources
CREATE TABLE IF NOT EXISTS public.data_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('csv_import', 'json_import', 'official_website', 'partner_direct', 'field_audit')),
  source_url TEXT,
  license_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 30. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 31. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('booking', 'pass', 'occupancy', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 32. business_model_scenarios
CREATE TABLE IF NOT EXISTS public.business_model_scenarios (
  id TEXT PRIMARY KEY CHECK (id IN ('conservative', 'base', 'optimistic')),
  label TEXT NOT NULL,
  parameters JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 33. analytics_events
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  place_id UUID REFERENCES public.places(id) ON DELETE SET NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  actor_role TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Operational helpers
CREATE TABLE IF NOT EXISTS public.import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  data_source_id UUID REFERENCES public.data_sources(id) ON DELETE SET NULL,
  filename TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('csv', 'json')),
  total_rows INTEGER NOT NULL,
  imported_count INTEGER NOT NULL,
  invalid_count INTEGER NOT NULL,
  duplicate_count INTEGER NOT NULL,
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  freshness_minutes INTEGER NOT NULL DEFAULT 15,
  aging_minutes INTEGER NOT NULL DEFAULT 60,
  allow_community_reporting BOOLEAN NOT NULL DEFAULT TRUE,
  community_rate_limit_minutes INTEGER NOT NULL DEFAULT 15,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
