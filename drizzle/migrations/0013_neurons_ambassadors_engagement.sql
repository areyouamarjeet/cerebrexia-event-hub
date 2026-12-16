ALTER TABLE public.neuron_ledger DROP CONSTRAINT neuron_ledger_reason_check;
ALTER TABLE public.neuron_ledger ADD CONSTRAINT neuron_ledger_reason_check CHECK (reason IN ('br_paid','br_paid_reversal','event_registration','event_registration_reversal','event_attendance','event_win','referral','referral_reversal','volunteer_shift','stall_visit','event_feedback','social_post','creator_content','creator_views','redemption','admin_adjustment','ambassador_code_br','ambassador_code_event','ambassador_code_reversal','cashout','neural_hunt','mystery_drop','squad','daily_streak','streak_bonus','prediction','life_saver'));
COMMENT ON TABLE public.neuron_event_feedback IS 'DEPRECATED: the event feedback reward was removed; this table is no longer written or read.';

-- Settings (service role only)
CREATE TABLE public.neuron_settings (
  id text PRIMARY KEY DEFAULT 'site' CHECK (id = 'site'),
  neuron_value_inr numeric NOT NULL DEFAULT 0.25 CHECK (neuron_value_inr > 0 AND neuron_value_inr <= 100),
  ambassador_discount_percent integer NOT NULL DEFAULT 10 CHECK (ambassador_discount_percent BETWEEN 1 AND 100),
  ambassador_discount_cap_inr numeric NOT NULL DEFAULT 50 CHECK (ambassador_discount_cap_inr >= 0),
  fest_start_date date,
  fest_end_date date,
  creator_budget_inr numeric NOT NULL DEFAULT 0 CHECK (creator_budget_inr >= 0),
  cashout_min_neurons integer NOT NULL DEFAULT 2000 CHECK (cashout_min_neurons > 0),
  hunt_enabled boolean NOT NULL DEFAULT false,
  drops_enabled boolean NOT NULL DEFAULT false,
  squads_enabled boolean NOT NULL DEFAULT false,
  double_hours_enabled boolean NOT NULL DEFAULT false,
  streak_enabled boolean NOT NULL DEFAULT false,
  predict_enabled boolean NOT NULL DEFAULT false,
  life_saver_enabled boolean NOT NULL DEFAULT false,
  cards_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.neuron_settings (id) VALUES ('site');
GRANT ALL ON public.neuron_settings TO service_role;
ALTER TABLE public.neuron_settings ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.neuron_feature_on(p text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT (to_jsonb(s) ->> (p || '_enabled'))::boolean FROM public.neuron_settings s WHERE s.id = 'site'), false);
$$;

-- Roles
CREATE TYPE public.app_role AS ENUM ('ambassador');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Creator codes live in the existing promo-code table
ALTER TABLE public.registration_promo_codes ADD COLUMN ambassador_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.registration_promo_codes ADD COLUMN custom_discount boolean NOT NULL DEFAULT false;
ALTER TABLE public.registration_promo_codes ADD COLUMN max_off numeric CHECK (max_off IS NULL OR max_off >= 0);
CREATE UNIQUE INDEX registration_promo_codes_ambassador_idx ON public.registration_promo_codes (ambassador_id) WHERE ambassador_id IS NOT NULL;

ALTER TABLE public.festival_bookings ADD COLUMN promo_code text;
ALTER TABLE public.festival_bookings ADD COLUMN promo_discount_paise integer NOT NULL DEFAULT 0 CHECK (promo_discount_paise >= 0);

CREATE TABLE public.ambassador_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  college text NOT NULL CHECK (char_length(college) BETWEEN 2 AND 200),
  course_year text NOT NULL CHECK (char_length(course_year) BETWEEN 2 AND 120),
  city text NOT NULL CHECK (char_length(city) BETWEEN 2 AND 120),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 10 AND 20),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 200),
  instagram_handle text NOT NULL CHECK (char_length(instagram_handle) BETWEEN 1 AND 60),
  instagram_followers integer NOT NULL CHECK (instagram_followers >= 0),
  youtube_channel text CHECK (youtube_channel IS NULL OR char_length(youtube_channel) <= 200),
  youtube_subscribers integer CHECK (youtube_subscribers IS NULL OR youtube_subscribers >= 0),
  id_proof_path text NOT NULL CHECK (char_length(id_proof_path) <= 300),
  pitch text NOT NULL CHECK (char_length(pitch) BETWEEN 10 AND 1500),
  desired_code text NOT NULL CHECK (desired_code ~ '^[A-Z0-9]{4,12}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  admin_note text CHECK (admin_note IS NULL OR char_length(admin_note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX ambassador_applications_status_idx ON public.ambassador_applications (status, created_at);
GRANT SELECT ON public.ambassador_applications TO authenticated;
GRANT ALL ON public.ambassador_applications TO service_role;
ALTER TABLE public.ambassador_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own ambassador application" ON public.ambassador_applications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.ambassadors (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE REFERENCES public.registration_promo_codes(code) ON UPDATE CASCADE,
  top3 boolean NOT NULL DEFAULT false,
  fulfilled_levels text[] NOT NULL DEFAULT '{}',
  approved_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ambassadors TO service_role;
ALTER TABLE public.ambassadors ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.ambassador_code_uses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL REFERENCES public.registration_promo_codes(code) ON UPDATE CASCADE,
  ambassador_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('br','event')),
  order_ref text NOT NULL UNIQUE,
  discount_paise integer NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','reversed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
CREATE INDEX ambassador_code_uses_ambassador_idx ON public.ambassador_code_uses (ambassador_id, status);
CREATE INDEX ambassador_code_uses_buyer_idx ON public.ambassador_code_uses (buyer_id, item_type);
CREATE INDEX ambassador_code_uses_code_idx ON public.ambassador_code_uses (code);
GRANT ALL ON public.ambassador_code_uses TO service_role;
ALTER TABLE public.ambassador_code_uses ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.neuron_cashouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  points integer NOT NULL CHECK (points > 0),
  method text NOT NULL CHECK (method IN ('amazon','upi')),
  payout_detail text NOT NULL CHECK (char_length(payout_detail) BETWEEN 3 AND 200),
  value_inr numeric,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  admin_note text CHECK (admin_note IS NULL OR char_length(admin_note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX neuron_cashouts_user_idx ON public.neuron_cashouts (user_id, created_at DESC);
CREATE UNIQUE INDEX neuron_cashouts_one_pending ON public.neuron_cashouts (user_id) WHERE status = 'pending';
GRANT SELECT ON public.neuron_cashouts TO authenticated;
GRANT ALL ON public.neuron_cashouts TO service_role;
ALTER TABLE public.neuron_cashouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own cash-out requests" ON public.neuron_cashouts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

-- Engagement tables (service role only; read through server functions)
CREATE TABLE public.neuron_double_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL DEFAULT '' CHECK (char_length(label) <= 120),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);
CREATE TABLE public.neuron_hunt_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 120),
  code text NOT NULL UNIQUE DEFAULT ('H' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 11))),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.neuron_drops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 120),
  code text NOT NULL UNIQUE DEFAULT ('D' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 11))),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  max_claims integer NOT NULL CHECK (max_claims > 0),
  claims integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);
CREATE TABLE public.neuron_squads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 40),
  invite_code text NOT NULL UNIQUE DEFAULT ('S' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))),
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX neuron_squads_created_by_idx ON public.neuron_squads (created_by);
CREATE TABLE public.neuron_squad_members (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  squad_id uuid NOT NULL REFERENCES public.neuron_squads(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX neuron_squad_members_squad_idx ON public.neuron_squad_members (squad_id);
CREATE TABLE public.neuron_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  options text[] NOT NULL CHECK (cardinality(options) BETWEEN 2 AND 50),
  locks_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','settled')),
  winner text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.neuron_prediction_picks (
  prediction_id uuid NOT NULL REFERENCES public.neuron_predictions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pick text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (prediction_id, user_id)
);
CREATE INDEX neuron_prediction_picks_user_idx ON public.neuron_prediction_picks (user_id);
GRANT ALL ON public.neuron_double_hours, public.neuron_hunt_codes, public.neuron_drops, public.neuron_squads, public.neuron_squad_members, public.neuron_predictions, public.neuron_prediction_picks TO service_role;
ALTER TABLE public.neuron_double_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_hunt_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_drops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_squad_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neuron_prediction_picks ENABLE ROW LEVEL SECURITY;

-- Awards: automatic awards double inside a Double Neuron Hours window.
CREATE OR REPLACE FUNCTION public.award_neurons(p_user uuid, p_points integer, p_reason text, p_source_ref text, p_created_by text DEFAULT 'system', p_note text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid; v_points integer := p_points;
BEGIN
  IF p_points > 0 AND p_reason IN ('br_paid','event_registration','referral','event_attendance','stall_visit','neural_hunt','mystery_drop','squad','daily_streak','streak_bonus','prediction')
     AND public.neuron_feature_on('double_hours')
     AND EXISTS (SELECT 1 FROM public.neuron_double_hours WHERE now() >= starts_at AND now() < ends_at) THEN
    v_points := p_points * 2;
  END IF;
  INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref, created_by, note)
  VALUES (p_user, v_points, p_reason, p_source_ref, coalesce(p_created_by, 'system'), p_note)
  ON CONFLICT ON CONSTRAINT neuron_ledger_once DO NOTHING RETURNING id INTO v_id;
  RETURN v_id IS NOT NULL;
END $$;

CREATE FUNCTION public.settle_neuron_squad(p_squad uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_members integer; v_paid integer;
BEGIN
  IF NOT public.neuron_feature_on('squads') THEN RETURN false; END IF;
  SELECT count(*), count(*) FILTER (WHERE EXISTS (SELECT 1 FROM public.basic_registration_orders o WHERE o.buyer_id = m.user_id AND o.status = 'paid'))
    INTO v_members, v_paid FROM public.neuron_squad_members m WHERE m.squad_id = p_squad;
  IF v_members <> 5 OR v_paid <> 5 THEN RETURN false; END IF;
  PERFORM public.award_neurons(m.user_id, 40, 'squad', p_squad::text) FROM public.neuron_squad_members m WHERE m.squad_id = p_squad;
  UPDATE public.neuron_squads SET completed_at = coalesce(completed_at, now()) WHERE id = p_squad;
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.neurons_on_br_order() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_referrer uuid; v_net integer; v_pts integer; v_use public.ambassador_code_uses; v_squad uuid;
BEGIN
  BEGIN
    SELECT coalesce(sum(points), 0) INTO v_net FROM public.neuron_ledger WHERE user_id = NEW.buyer_id AND reason IN ('br_paid','br_paid_reversal');
    IF NEW.status = 'paid' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'paid') THEN
      IF v_net <= 0 THEN
        PERFORM public.award_neurons(NEW.buyer_id, 50, 'br_paid', NEW.id::text);
        SELECT referred_by INTO v_referrer FROM public.registration_credentials WHERE user_id = NEW.buyer_id;
        IF v_referrer IS NOT NULL AND v_referrer <> NEW.buyer_id THEN
          PERFORM public.award_neurons(v_referrer, 50, 'referral', NEW.buyer_id::text);
        END IF;
      END IF;
    ELSIF TG_OP = 'UPDATE' AND OLD.status = 'paid' AND NEW.status IN ('refunded','cancelled') THEN
      IF v_net > 0 AND NOT EXISTS (SELECT 1 FROM public.basic_registration_orders WHERE buyer_id = NEW.buyer_id AND status = 'paid' AND id <> NEW.id) THEN
        PERFORM public.award_neurons(NEW.buyer_id, -v_net, 'br_paid_reversal', NEW.id::text);
        SELECT referred_by INTO v_referrer FROM public.registration_credentials WHERE user_id = NEW.buyer_id;
        IF v_referrer IS NOT NULL THEN
          SELECT coalesce(sum(points), 0) INTO v_pts FROM public.neuron_ledger WHERE user_id = v_referrer AND reason IN ('referral','referral_reversal') AND source_ref = NEW.buyer_id::text;
          IF v_pts > 0 THEN PERFORM public.award_neurons(v_referrer, -v_pts, 'referral_reversal', NEW.buyer_id::text); END IF;
        END IF;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_br_order failed: %', SQLERRM;
  END;
  -- Creator code and squad effects, kept apart so one failure never undoes the other.
  BEGIN
    IF NEW.status = 'paid' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'paid') THEN
      UPDATE public.ambassador_code_uses SET status = 'paid', paid_at = now() WHERE order_ref = NEW.id::text AND item_type = 'br' AND status = 'pending' RETURNING * INTO v_use;
      IF FOUND THEN PERFORM public.award_neurons(v_use.ambassador_id, 60, 'ambassador_code_br', NEW.id::text); END IF;
    ELSIF TG_OP = 'UPDATE' AND OLD.status = 'paid' AND NEW.status IN ('refunded','cancelled') THEN
      UPDATE public.ambassador_code_uses SET status = 'reversed' WHERE order_ref = NEW.id::text AND item_type = 'br' AND status = 'paid' RETURNING * INTO v_use;
      IF FOUND THEN
        SELECT coalesce(sum(points), 0) INTO v_pts FROM public.neuron_ledger WHERE user_id = v_use.ambassador_id AND reason = 'ambassador_code_br' AND source_ref = NEW.id::text;
        IF v_pts > 0 THEN PERFORM public.award_neurons(v_use.ambassador_id, -v_pts, 'ambassador_code_reversal', NEW.id::text); END IF;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_br_order creator code failed: %', SQLERRM;
  END;
  BEGIN
    IF NEW.status = 'paid' THEN
      SELECT squad_id INTO v_squad FROM public.neuron_squad_members WHERE user_id = NEW.buyer_id;
      IF v_squad IS NOT NULL THEN PERFORM public.settle_neuron_squad(v_squad); END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_br_order squad failed: %', SQLERRM;
  END;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.neurons_on_booking() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_pts integer; v_use public.ambassador_code_uses;
BEGIN
  BEGIN
    IF NEW.kind = 'event' AND NEW.status IN ('paid','confirmed') AND (TG_OP = 'INSERT' OR OLD.status NOT IN ('paid','confirmed')) THEN
      PERFORM public.award_neurons(NEW.buyer_id, 20, 'event_registration', NEW.item_slug);
    ELSIF TG_OP = 'UPDATE' AND NEW.kind = 'event' AND OLD.status IN ('paid','confirmed') AND NEW.status IN ('refunded','cancelled') THEN
      SELECT coalesce(sum(points), 0) INTO v_pts FROM public.neuron_ledger WHERE user_id = NEW.buyer_id AND reason IN ('event_registration','event_registration_reversal') AND source_ref = NEW.item_slug;
      IF v_pts > 0 AND NOT EXISTS (SELECT 1 FROM public.festival_bookings WHERE buyer_id = NEW.buyer_id AND kind = 'event' AND item_slug = NEW.item_slug AND status IN ('paid','confirmed') AND id <> NEW.id) THEN
        PERFORM public.award_neurons(NEW.buyer_id, -v_pts, 'event_registration_reversal', NEW.item_slug);
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_booking failed: %', SQLERRM;
  END;
  BEGIN
    IF NEW.kind = 'event' AND NEW.status = 'paid' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'paid') THEN
      UPDATE public.ambassador_code_uses SET status = 'paid', paid_at = now() WHERE order_ref = NEW.id::text AND item_type = 'event' AND status = 'pending' RETURNING * INTO v_use;
      IF FOUND THEN PERFORM public.award_neurons(v_use.ambassador_id, 20, 'ambassador_code_event', NEW.id::text); END IF;
    ELSIF TG_OP = 'UPDATE' AND NEW.kind = 'event' AND OLD.status = 'paid' AND NEW.status IN ('refunded','cancelled') THEN
      UPDATE public.ambassador_code_uses SET status = 'reversed' WHERE order_ref = NEW.id::text AND item_type = 'event' AND status = 'paid' RETURNING * INTO v_use;
      IF FOUND THEN
        SELECT coalesce(sum(points), 0) INTO v_pts FROM public.neuron_ledger WHERE user_id = v_use.ambassador_id AND reason = 'ambassador_code_event' AND source_ref = NEW.id::text;
        IF v_pts > 0 THEN PERFORM public.award_neurons(v_use.ambassador_id, -v_pts, 'ambassador_code_reversal', NEW.id::text); END IF;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_booking creator code failed: %', SQLERRM;
  END;
  RETURN NEW;
END $$;

-- Creator codes
CREATE FUNCTION public.resolve_ambassador_code(p_code text, p_buyer uuid, p_item_type text, p_order_ref text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.registration_promo_codes; s public.neuron_settings;
BEGIN
  SELECT * INTO c FROM public.registration_promo_codes WHERE code = upper(trim(p_code));
  IF NOT FOUND OR c.ambassador_id IS NULL THEN RETURN jsonb_build_object('result', 'not_ambassador'); END IF;
  IF NOT c.active THEN RETURN jsonb_build_object('result', 'inactive'); END IF;
  IF p_buyer IS NOT NULL THEN
    IF c.ambassador_id = p_buyer THEN RETURN jsonb_build_object('result', 'own_code'); END IF;
    IF EXISTS (SELECT 1 FROM public.ambassador_code_uses WHERE buyer_id = p_buyer AND item_type = p_item_type AND status = 'paid' AND order_ref IS DISTINCT FROM p_order_ref) THEN
      RETURN jsonb_build_object('result', 'already_used');
    END IF;
  END IF;
  SELECT * INTO s FROM public.neuron_settings WHERE id = 'site';
  IF c.custom_discount THEN
    RETURN jsonb_build_object('result', 'ok', 'code', c.code, 'ambassador_id', c.ambassador_id, 'discount_type', c.discount_type, 'percent_off', c.percent_off, 'amount_off', c.amount_off, 'max_off', c.max_off);
  END IF;
  RETURN jsonb_build_object('result', 'ok', 'code', c.code, 'ambassador_id', c.ambassador_id, 'discount_type', 'percentage', 'percent_off', s.ambassador_discount_percent, 'amount_off', 0, 'max_off', s.ambassador_discount_cap_inr);
END $$;

CREATE FUNCTION public.record_ambassador_code_use(p_code text, p_buyer uuid, p_item_type text, p_order_ref text, p_discount_paise integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb;
BEGIN
  r := public.resolve_ambassador_code(p_code, p_buyer, p_item_type, p_order_ref);
  IF r ->> 'result' <> 'ok' THEN RETURN r ->> 'result'; END IF;
  INSERT INTO public.ambassador_code_uses (code, ambassador_id, buyer_id, item_type, order_ref, discount_paise)
  VALUES (r ->> 'code', (r ->> 'ambassador_id')::uuid, p_buyer, p_item_type, p_order_ref, greatest(0, p_discount_paise))
  ON CONFLICT (order_ref) DO NOTHING;
  RETURN 'ok';
END $$;

CREATE FUNCTION public.approve_ambassador(p_app uuid, p_code text, p_note text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.ambassador_applications; v_code text := upper(trim(p_code));
BEGIN
  SELECT * INTO a FROM public.ambassador_applications WHERE id = p_app FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF a.status <> 'pending' THEN RETURN 'already_reviewed'; END IF;
  IF v_code !~ '^[A-Z0-9]{4,12}$' THEN RETURN 'invalid_code'; END IF;
  IF EXISTS (SELECT 1 FROM public.registration_promo_codes WHERE code = v_code) THEN RETURN 'code_taken'; END IF;
  INSERT INTO public.registration_promo_codes (code, percent_off, discount_type, amount_off, active, ambassador_id) VALUES (v_code, 0, 'percentage', 0, true, a.user_id);
  INSERT INTO public.ambassadors (user_id, code) VALUES (a.user_id, v_code);
  INSERT INTO public.user_roles (user_id, role) VALUES (a.user_id, 'ambassador') ON CONFLICT DO NOTHING;
  UPDATE public.ambassador_applications SET status = 'approved', admin_note = nullif(trim(coalesce(p_note, '')), ''), reviewed_at = now() WHERE id = p_app;
  RETURN 'approved';
END $$;

CREATE FUNCTION public.rename_ambassador_code(p_user uuid, p_code text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_code text := upper(trim(p_code));
BEGIN
  IF v_code !~ '^[A-Z0-9]{4,12}$' THEN RETURN 'invalid_code'; END IF;
  IF EXISTS (SELECT 1 FROM public.registration_promo_codes WHERE code = v_code) THEN RETURN 'code_taken'; END IF;
  UPDATE public.registration_promo_codes SET code = v_code WHERE ambassador_id = p_user;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  RETURN 'ok';
END $$;

-- Budget and cash-out
CREATE FUNCTION public.neuron_creator_budget() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'issued', i.issued,
    'value_inr', round(i.issued * s.neuron_value_inr, 2),
    'discounts_inr', round(d.paise / 100.0, 2),
    'cashouts_inr', c.paid,
    'budget_inr', s.creator_budget_inr,
    'used_inr', round(i.issued * s.neuron_value_inr + d.paise / 100.0, 2),
    'percent', CASE WHEN s.creator_budget_inr > 0 THEN round(100 * (i.issued * s.neuron_value_inr + d.paise / 100.0) / s.creator_budget_inr, 1) ELSE NULL END)
  FROM public.neuron_settings s,
    (SELECT coalesce(sum(points), 0)::integer AS issued FROM public.neuron_ledger WHERE reason IN ('creator_content','creator_views','ambassador_code_br','ambassador_code_event','ambassador_code_reversal')) i,
    (SELECT coalesce(sum(discount_paise), 0)::bigint AS paise FROM public.ambassador_code_uses WHERE status = 'paid') d,
    (SELECT coalesce(sum(value_inr), 0) AS paid FROM public.neuron_cashouts WHERE status = 'approved') c
  WHERE s.id = 'site';
$$;

CREATE FUNCTION public.request_neuron_cashout(p_user uuid, p_points integer, p_method text, p_detail text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.neuron_settings; v_balance integer;
BEGIN
  IF NOT (public.has_role(p_user, 'ambassador') OR EXISTS (SELECT 1 FROM public.neuron_submissions WHERE user_id = p_user AND kind = 'creator' AND status = 'approved')) THEN RETURN 'not_eligible'; END IF;
  SELECT * INTO s FROM public.neuron_settings WHERE id = 'site';
  IF s.fest_end_date IS NULL OR (now() AT TIME ZONE 'Asia/Kolkata')::date <= s.fest_end_date THEN RETURN 'too_early'; END IF;
  IF p_points < s.cashout_min_neurons THEN RETURN 'below_minimum'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text, 0));
  SELECT coalesce(sum(points), 0) INTO v_balance FROM public.neuron_ledger WHERE user_id = p_user;
  IF v_balance < p_points THEN RETURN 'insufficient'; END IF;
  IF EXISTS (SELECT 1 FROM public.neuron_cashouts WHERE user_id = p_user AND status = 'pending') THEN RETURN 'pending_exists'; END IF;
  INSERT INTO public.neuron_cashouts (user_id, points, method, payout_detail) VALUES (p_user, p_points, p_method, trim(p_detail));
  RETURN 'ok';
END $$;

CREATE FUNCTION public.review_neuron_cashout(p_id uuid, p_approve boolean, p_note text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.neuron_cashouts; s public.neuron_settings; b jsonb; v_balance integer; v_note text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  SELECT * INTO c FROM public.neuron_cashouts WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF c.status <> 'pending' THEN RETURN 'already_reviewed'; END IF;
  IF NOT p_approve THEN
    UPDATE public.neuron_cashouts SET status = 'rejected', admin_note = v_note, reviewed_at = now() WHERE id = p_id;
    RETURN 'rejected';
  END IF;
  SELECT * INTO s FROM public.neuron_settings WHERE id = 'site';
  b := public.neuron_creator_budget();
  IF s.creator_budget_inr <= 0 THEN RETURN 'no_budget'; END IF;
  IF (b ->> 'used_inr')::numeric > s.creator_budget_inr THEN RETURN 'over_budget'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(c.user_id::text, 0));
  SELECT coalesce(sum(points), 0) INTO v_balance FROM public.neuron_ledger WHERE user_id = c.user_id;
  IF v_balance < c.points THEN RETURN 'insufficient'; END IF;
  INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref, created_by, note) VALUES (c.user_id, -c.points, 'cashout', c.id::text, 'admin', c.method);
  UPDATE public.neuron_cashouts SET status = 'approved', value_inr = round(c.points * s.neuron_value_inr, 2), admin_note = v_note, reviewed_at = now() WHERE id = p_id;
  RETURN 'approved';
END $$;

-- Engagement
CREATE FUNCTION public.claim_neuron_scan(p_user uuid, p_code text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h public.neuron_hunt_codes; d public.neuron_drops; v text := upper(trim(p_code)); v_new boolean; v_pts integer; v_found integer; v_total integer;
BEGIN
  SELECT * INTO h FROM public.neuron_hunt_codes WHERE code = v;
  IF FOUND THEN
    IF NOT public.neuron_feature_on('hunt') OR NOT h.active THEN RETURN jsonb_build_object('result', 'off', 'kind', 'hunt'); END IF;
    v_new := public.award_neurons(p_user, 25, 'neural_hunt', h.id::text);
    SELECT points INTO v_pts FROM public.neuron_ledger WHERE user_id = p_user AND reason = 'neural_hunt' AND source_ref = h.id::text;
    SELECT count(*), count(*) FILTER (WHERE EXISTS (SELECT 1 FROM public.neuron_ledger l WHERE l.user_id = p_user AND l.reason = 'neural_hunt' AND l.source_ref = c.id::text))
      INTO v_total, v_found FROM public.neuron_hunt_codes c WHERE c.active;
    RETURN jsonb_build_object('result', CASE WHEN v_new THEN 'ok' ELSE 'already' END, 'kind', 'hunt', 'label', h.label, 'points', v_pts, 'found', v_found, 'total', v_total);
  END IF;
  SELECT * INTO d FROM public.neuron_drops WHERE code = v FOR UPDATE;
  IF FOUND THEN
    IF NOT public.neuron_feature_on('drops') OR NOT d.active THEN RETURN jsonb_build_object('result', 'off', 'kind', 'drop'); END IF;
    IF now() < d.starts_at THEN RETURN jsonb_build_object('result', 'not_started', 'kind', 'drop', 'label', d.label); END IF;
    IF now() >= d.ends_at THEN RETURN jsonb_build_object('result', 'ended', 'kind', 'drop', 'label', d.label); END IF;
    IF EXISTS (SELECT 1 FROM public.neuron_ledger WHERE user_id = p_user AND reason = 'mystery_drop' AND source_ref = d.id::text) THEN RETURN jsonb_build_object('result', 'already', 'kind', 'drop', 'label', d.label); END IF;
    IF d.claims >= d.max_claims THEN RETURN jsonb_build_object('result', 'full', 'kind', 'drop', 'label', d.label); END IF;
    PERFORM public.award_neurons(p_user, 50, 'mystery_drop', d.id::text);
    UPDATE public.neuron_drops SET claims = claims + 1 WHERE id = d.id;
    SELECT points INTO v_pts FROM public.neuron_ledger WHERE user_id = p_user AND reason = 'mystery_drop' AND source_ref = d.id::text;
    RETURN jsonb_build_object('result', 'ok', 'kind', 'drop', 'label', d.label, 'points', v_pts);
  END IF;
  RETURN jsonb_build_object('result', 'invalid');
END $$;

CREATE FUNCTION public.create_neuron_squad(p_user uuid, p_name text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT public.neuron_feature_on('squads') THEN RETURN 'off'; END IF;
  IF EXISTS (SELECT 1 FROM public.neuron_squad_members WHERE user_id = p_user) THEN RETURN 'in_squad'; END IF;
  INSERT INTO public.neuron_squads (name, created_by) VALUES (trim(p_name), p_user) RETURNING id INTO v_id;
  INSERT INTO public.neuron_squad_members (user_id, squad_id) VALUES (p_user, v_id);
  RETURN 'ok';
END $$;

CREATE FUNCTION public.join_neuron_squad(p_user uuid, p_code text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE q public.neuron_squads;
BEGIN
  IF NOT public.neuron_feature_on('squads') THEN RETURN 'off'; END IF;
  IF EXISTS (SELECT 1 FROM public.neuron_squad_members WHERE user_id = p_user) THEN RETURN 'in_squad'; END IF;
  SELECT * INTO q FROM public.neuron_squads WHERE invite_code = upper(trim(p_code)) FOR UPDATE;
  IF NOT FOUND THEN RETURN 'invalid'; END IF;
  IF (SELECT count(*) FROM public.neuron_squad_members WHERE squad_id = q.id) >= 5 THEN RETURN 'full'; END IF;
  INSERT INTO public.neuron_squad_members (user_id, squad_id) VALUES (p_user, q.id);
  PERFORM public.settle_neuron_squad(q.id);
  RETURN 'ok';
END $$;

CREATE FUNCTION public.neuron_daily_checkin(p_user uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.neuron_settings; v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date; v_day date; v_len integer := 0; v_bonus boolean := false;
BEGIN
  IF NOT public.neuron_feature_on('streak') THEN RETURN jsonb_build_object('result', 'off'); END IF;
  SELECT * INTO s FROM public.neuron_settings WHERE id = 'site';
  IF s.fest_start_date IS NULL OR s.fest_end_date IS NULL OR v_today < s.fest_start_date OR v_today > s.fest_end_date THEN RETURN jsonb_build_object('result', 'outside'); END IF;
  IF NOT public.award_neurons(p_user, 5, 'daily_streak', v_today::text) THEN RETURN jsonb_build_object('result', 'already'); END IF;
  v_day := v_today;
  WHILE EXISTS (SELECT 1 FROM public.neuron_ledger WHERE user_id = p_user AND reason = 'daily_streak' AND source_ref = v_day::text) LOOP
    v_len := v_len + 1; v_day := v_day - 1;
  END LOOP;
  IF v_len >= 7 THEN v_bonus := public.award_neurons(p_user, 100, 'streak_bonus', (v_day + 1)::text); END IF;
  RETURN jsonb_build_object('result', 'ok', 'streak', v_len, 'bonus', v_bonus);
END $$;

CREATE FUNCTION public.pick_neuron_prediction(p_user uuid, p_id uuid, p_pick text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.neuron_predictions;
BEGIN
  IF NOT public.neuron_feature_on('predict') THEN RETURN 'off'; END IF;
  SELECT * INTO p FROM public.neuron_predictions WHERE id = p_id FOR SHARE;
  IF NOT FOUND THEN RETURN 'invalid'; END IF;
  IF p.status <> 'open' OR now() >= p.locks_at THEN RETURN 'locked'; END IF;
  IF NOT (p_pick = ANY (p.options)) THEN RETURN 'invalid'; END IF;
  INSERT INTO public.neuron_prediction_picks (prediction_id, user_id, pick) VALUES (p_id, p_user, p_pick)
  ON CONFLICT (prediction_id, user_id) DO UPDATE SET pick = EXCLUDED.pick, created_at = now();
  RETURN 'ok';
END $$;

CREATE FUNCTION public.settle_neuron_prediction(p_id uuid, p_winner text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.neuron_predictions; v_count integer := 0;
BEGIN
  SELECT * INTO p FROM public.neuron_predictions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR p.status = 'settled' THEN RETURN -1; END IF;
  IF NOT (p_winner = ANY (p.options)) THEN RETURN -2; END IF;
  UPDATE public.neuron_predictions SET status = 'settled', winner = p_winner, locks_at = least(locks_at, now()) WHERE id = p_id;
  IF public.neuron_feature_on('predict') THEN
    SELECT count(*) FILTER (WHERE public.award_neurons(k.user_id, 20, 'prediction', p_id::text)) INTO v_count FROM public.neuron_prediction_picks k WHERE k.prediction_id = p_id AND k.pick = p_winner;
  END IF;
  RETURN v_count;
END $$;

CREATE FUNCTION public.award_life_saver(p_user uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.neuron_feature_on('life_saver') THEN RETURN 'off'; END IF;
  IF public.award_neurons(p_user, 150, 'life_saver', 'blood-donation', 'admin') THEN RETURN 'ok'; END IF;
  RETURN 'already';
END $$;

-- Tiers and leaderboards ignore cash-outs as well as redemptions.
CREATE OR REPLACE VIEW public.neuron_balances WITH (security_invoker = true) AS
  SELECT user_id,
    sum(points)::integer AS balance,
    coalesce(sum(points) FILTER (WHERE reason NOT IN ('redemption','cashout')), 0)::integer AS earned,
    coalesce(sum(points) FILTER (WHERE reason IN ('creator_content','creator_views')), 0)::integer AS creator_points,
    public.neuron_tier(coalesce(sum(points) FILTER (WHERE reason NOT IN ('redemption','cashout')), 0)::integer) AS tier
  FROM public.neuron_ledger GROUP BY user_id;

CREATE OR REPLACE FUNCTION public.neuron_leaderboard(p_track text DEFAULT 'overall') RETURNS TABLE (place bigint, name text, college text, points integer, tier text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT row_number() OVER (ORDER BY t.pts DESC, t.first_at), coalesce(nullif(trim(p.full_name), ''), 'Festival member'), coalesce(nullif(trim(p.college), ''), '—'), t.pts, public.neuron_tier(t.earned)
  FROM (
    SELECT user_id,
      coalesce(sum(points) FILTER (WHERE reason NOT IN ('redemption','cashout') AND (p_track <> 'creators' OR reason IN ('creator_content','creator_views'))), 0)::integer AS pts,
      coalesce(sum(points) FILTER (WHERE reason NOT IN ('redemption','cashout')), 0)::integer AS earned,
      min(created_at) AS first_at
    FROM public.neuron_ledger GROUP BY user_id
  ) t JOIN public.profiles p ON p.id = t.user_id
  WHERE t.pts > 0 ORDER BY t.pts DESC, t.first_at LIMIT 50;
$$;

CREATE OR REPLACE FUNCTION public.neuron_college_leaderboard() RETURNS TABLE (place bigint, college text, points integer, members integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT row_number() OVER (ORDER BY c.pts DESC, c.name), c.name, c.pts, c.members FROM (
    SELECT min(trim(p.college)) AS name, sum(t.earned)::integer AS pts, count(*)::integer AS members
    FROM (SELECT user_id, coalesce(sum(points) FILTER (WHERE reason NOT IN ('redemption','cashout')), 0) AS earned FROM public.neuron_ledger GROUP BY user_id) t
    JOIN public.profiles p ON p.id = t.user_id
    WHERE t.earned > 0 AND nullif(trim(p.college), '') IS NOT NULL
    GROUP BY lower(regexp_replace(trim(p.college), '\s+', ' ', 'g'))
  ) c ORDER BY c.pts DESC, c.name LIMIT 50;
$$;

REVOKE ALL ON FUNCTION public.neuron_feature_on(text), public.settle_neuron_squad(uuid), public.resolve_ambassador_code(text, uuid, text, text), public.record_ambassador_code_use(text, uuid, text, text, integer), public.approve_ambassador(uuid, text, text), public.rename_ambassador_code(uuid, text), public.neuron_creator_budget(), public.request_neuron_cashout(uuid, integer, text, text), public.review_neuron_cashout(uuid, boolean, text), public.claim_neuron_scan(uuid, text), public.create_neuron_squad(uuid, text), public.join_neuron_squad(uuid, text), public.neuron_daily_checkin(uuid), public.pick_neuron_prediction(uuid, uuid, text), public.settle_neuron_prediction(uuid, text), public.award_life_saver(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.neuron_feature_on(text), public.settle_neuron_squad(uuid), public.resolve_ambassador_code(text, uuid, text, text), public.record_ambassador_code_use(text, uuid, text, text, integer), public.approve_ambassador(uuid, text, text), public.rename_ambassador_code(uuid, text), public.neuron_creator_budget(), public.request_neuron_cashout(uuid, integer, text, text), public.review_neuron_cashout(uuid, boolean, text), public.claim_neuron_scan(uuid, text), public.create_neuron_squad(uuid, text), public.join_neuron_squad(uuid, text), public.neuron_daily_checkin(uuid), public.pick_neuron_prediction(uuid, uuid, text), public.settle_neuron_prediction(uuid, text), public.award_life_saver(uuid) TO service_role;