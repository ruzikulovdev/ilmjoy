-- ============================================================================
-- ILMJOY MVP — 0003 Row Level Security (RLS) & Atomic Transaction Functions
-- ============================================================================

-- Enable RLS across all core tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opening_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.occupancy_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookable_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_outs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_model_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Role lookup helpers
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT id FROM public.users WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (SELECT role FROM public.users WHERE auth_user_id = auth.uid() LIMIT 1),
    'guest'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.current_app_role() = 'super_admin';
$$;

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members om
    JOIN public.users u ON u.id = om.user_id
    WHERE u.auth_user_id = auth.uid()
      AND om.organization_id = target_org_id
      AND om.is_active = TRUE
  );
$$;

-- Public catalog read policies
CREATE POLICY "Public read categories" ON public.place_categories FOR SELECT USING (TRUE);
CREATE POLICY "Public read visible places" ON public.places
  FOR SELECT USING (
    verification_status IN ('listed', 'verified', 'active_partner')
    OR public.is_super_admin()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
  );
CREATE POLICY "Public read place children" ON public.place_services FOR SELECT USING (TRUE);
CREATE POLICY "Public read place amenities" ON public.place_amenities FOR SELECT USING (TRUE);
CREATE POLICY "Public read place photos" ON public.place_photos FOR SELECT USING (TRUE);
CREATE POLICY "Public read opening hours" ON public.opening_hours FOR SELECT USING (TRUE);
CREATE POLICY "Public read access rules" ON public.access_rules FOR SELECT USING (TRUE);
CREATE POLICY "Public read bookable spaces" ON public.bookable_spaces FOR SELECT USING (TRUE);
CREATE POLICY "Public read partner offers" ON public.partner_offers FOR SELECT USING (active = TRUE OR public.is_super_admin());
CREATE POLICY "Public read partner quotas" ON public.partner_quotas FOR SELECT USING (active = TRUE OR public.is_super_admin());
CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (TRUE);
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "Public read settings" ON public.system_settings FOR SELECT USING (TRUE);

-- Own user profile / bookings / passes / favorites / notifications
CREATE POLICY "Own profile read/update" ON public.profiles
  FOR ALL USING (user_id = public.current_app_user_id() OR public.is_super_admin());

CREATE POLICY "Bookings scoped access" ON public.bookings
  FOR SELECT USING (
    user_id = public.current_app_user_id()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
    OR public.is_super_admin()
  );

CREATE POLICY "Passes scoped access" ON public.passes
  FOR SELECT USING (
    user_id = public.current_app_user_id()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
    OR public.is_super_admin()
  );

CREATE POLICY "Favorites own access" ON public.favorites
  FOR ALL USING (user_id = public.current_app_user_id());

CREATE POLICY "Notifications own access" ON public.notifications
  FOR ALL USING (user_id = public.current_app_user_id() OR public.is_super_admin());

-- Leads strictly gated to consented records of the partner's own organization
CREATE POLICY "Partner reads own consented leads" ON public.leads
  FOR SELECT USING (
    consent_granted = TRUE
    AND (public.is_org_member(organization_id) OR public.is_super_admin())
  );

-- Waitlist insert allowed publicly; read restricted to Super Admin only (NEVER Investor PII!)
CREATE POLICY "Public waitlist insert" ON public.waitlist FOR INSERT WITH CHECK (consent_granted = TRUE);
CREATE POLICY "Admin waitlist read" ON public.waitlist FOR SELECT USING (public.is_super_admin());

-- Investor & Admin access to aggregated scenarios
CREATE POLICY "Investor or Admin read scenarios" ON public.business_model_scenarios
  FOR SELECT USING (public.current_app_role() IN ('investor', 'super_admin'));

CREATE POLICY "Admin audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_super_admin());

-- Aggregated Investor Summary View (Zero PII)
CREATE OR REPLACE VIEW public.investor_summary_view AS
SELECT
  COUNT(*) FILTER (WHERE NOT is_demo AND verification_status IN ('listed', 'verified', 'active_partner')) AS actual_places_count,
  COUNT(*) FILTER (WHERE NOT is_demo AND verification_status IN ('verified', 'active_partner')) AS actual_verified_places_count,
  COUNT(*) FILTER (WHERE NOT is_demo AND partner_status = 'active_partner') AS actual_active_partners_count,
  (SELECT COUNT(*) FROM public.waitlist) AS actual_waitlist_count,
  COUNT(*) FILTER (WHERE is_demo) AS demo_places_count
FROM public.places;

-- Atomic Booking RPC preventing concurrent double-booking of the last available slot
CREATE OR REPLACE FUNCTION public.create_atomic_booking(
  p_place_id UUID,
  p_space_id UUID,
  p_user_id UUID,
  p_booking_date DATE,
  p_start_time TIME,
  p_end_time TIME,
  p_quota_id UUID DEFAULT NULL,
  p_pass_code TEXT DEFAULT NULL,
  p_nonce TEXT DEFAULT NULL,
  p_qr_token_hash TEXT DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '12 hours')
)
RETURNS TABLE (booking_id UUID, pass_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_space_cap INTEGER;
  v_org_id UUID;
  v_overlap_count INTEGER;
  v_booking_id UUID;
  v_pass_id UUID;
BEGIN
  -- Lock space row so concurrent transactions serialize on the last seat
  SELECT bs.capacity, p.organization_id
    INTO v_space_cap, v_org_id
  FROM public.bookable_spaces bs
  JOIN public.places p ON p.id = bs.place_id
  WHERE bs.id = p_space_id AND bs.place_id = p_place_id AND bs.is_active = TRUE
  FOR UPDATE;

  IF v_space_cap IS NULL THEN
    RAISE EXCEPTION 'BOOKABLE_SPACE_NOT_FOUND';
  END IF;

  SELECT COUNT(*)
    INTO v_overlap_count
  FROM public.bookings b
  WHERE b.space_id = p_space_id
    AND b.booking_date = p_booking_date
    AND b.status IN ('pending', 'confirmed', 'checked_in')
    AND b.start_time < p_end_time
    AND b.end_time > p_start_time;

  IF v_overlap_count >= v_space_cap THEN
    RAISE EXCEPTION 'NO_AVAILABLE_CAPACITY';
  END IF;

  INSERT INTO public.bookings (
    place_id, organization_id, space_id, quota_id, user_id,
    booking_date, start_time, end_time, status
  ) VALUES (
    p_place_id, v_org_id, p_space_id, p_quota_id, p_user_id,
    p_booking_date, p_start_time, p_end_time, 'confirmed'
  )
  RETURNING id INTO v_booking_id;

  IF p_pass_code IS NOT NULL AND p_nonce IS NOT NULL AND p_qr_token_hash IS NOT NULL THEN
    INSERT INTO public.passes (
      pass_code, booking_id, place_id, organization_id, user_id,
      nonce, qr_token_hash, status, expires_at
    ) VALUES (
      p_pass_code, v_booking_id, p_place_id, v_org_id, p_user_id,
      p_nonce, p_qr_token_hash, 'active', p_expires_at
    )
    RETURNING id INTO v_pass_id;
  END IF;

  RETURN QUERY SELECT v_booking_id, v_pass_id;
END;
$$;
