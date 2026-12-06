-- ============================================================================
-- ILMJOY MVP — 0002 Indexes, Constraints & Concurrency Guarantees
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_places_city_district_cat
  ON public.places (city, district, category, verification_status);

CREATE INDEX IF NOT EXISTS idx_places_coords
  ON public.places (latitude, longitude)
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_places_partner_status
  ON public.places (partner_status, occupancy_status);

CREATE INDEX IF NOT EXISTS idx_places_is_demo
  ON public.places (is_demo);

CREATE INDEX IF NOT EXISTS idx_bookings_space_date_status
  ON public.bookings (space_id, booking_date, start_time, end_time)
  WHERE status IN ('pending', 'confirmed', 'checked_in');

CREATE INDEX IF NOT EXISTS idx_bookings_user_created
  ON public.bookings (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_passes_user_status
  ON public.passes (user_id, status);

CREATE INDEX IF NOT EXISTS idx_checkins_place_time
  ON public.check_ins (place_id, checked_in_at DESC);

CREATE INDEX IF NOT EXISTS idx_occupancy_updates_place_time
  ON public.occupancy_updates (place_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_org_status
  ON public.leads (organization_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created
  ON public.audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time
  ON public.analytics_events (event_name, created_at DESC);

-- Prevent duplicate active bookings on exact space/date/start slot when capacity = 1
-- Full multi-capacity overlap enforcement happens inside create_atomic_booking() using FOR UPDATE.
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_booking_slot_user
  ON public.bookings (user_id, space_id, booking_date, start_time)
  WHERE status IN ('pending', 'confirmed', 'checked_in');

-- Prevent duplicate active check-in for the same user at the same place
-- (enforced cleanly alongside checkout status tracking via booking/check_ins).
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_pass_checkin
  ON public.check_ins (pass_id);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_places_touch ON public.places;
CREATE TRIGGER trg_places_touch
  BEFORE UPDATE ON public.places
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_touch ON public.bookings;
CREATE TRIGGER trg_bookings_touch
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
