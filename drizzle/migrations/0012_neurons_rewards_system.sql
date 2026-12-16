-- Allow refunded / cancelled payment states so Neurons can be reversed.
ALTER TABLE public.basic_registration_orders DROP CONSTRAINT basic_registration_orders_status_check;
ALTER TABLE public.basic_registration_orders ADD CONSTRAINT basic_registration_orders_status_check CHECK (status IN ('pending','paid','refunded','cancelled'));
ALTER TABLE public.festival_bookings DROP CONSTRAINT festival_bookings_status_check;
ALTER TABLE public.festival_bookings ADD CONSTRAINT festival_bookings_status_check CHECK (status IN ('pending','paid','confirmed','refunded','cancelled'));

-- Referral codes on the existing per-user credentials row.
CREATE FUNCTION public.gen_referral_code() RETURNS text LANGUAGE sql VOLATILE SET search_path = public AS $$
  SELECT 'N' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7));
$$;
ALTER TABLE public.registration_credentials ADD COLUMN referral_code text;
ALTER TABLE public.registration_credentials ADD COLUMN referred_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.registration_credentials ADD COLUMN creator_of_year boolean NOT NULL DEFAULT false;
UPDATE public.registration_credentials SET referral_code = public.gen_referral_code() WHERE referral_code IS NULL;
ALTER TABLE public.registration_credentials ALTER COLUMN referral_code SET DEFAULT public.gen_referral_code();
ALTER TABLE public.registration_credentials ALTER COLUMN referral_code SET NOT NULL;
ALTER TABLE public.registration_credentials ADD CONSTRAINT registration_credentials_referral_code_key UNIQUE (referral_code);
CREATE INDEX registration_credentials_referred_by_idx ON public.registration_credentials (referred_by);

-- Ledger
CREATE TABLE public.neuron_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  points integer NOT NULL CHECK (points <> 0),
  reason text NOT NULL CHECK (reason IN ('br_paid','br_paid_reversal','event_registration','event_registration_reversal','event_attendance','event_win','referral','referral_reversal','volunteer_shift','stall_visit','event_feedback','social_post','creator_content','creator_views','redemption','admin_adjustment')),
  source_ref text NOT NULL CHECK (char_length(source_ref) BETWEEN 1 AND 200),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL DEFAULT 'system',
  CONSTRAINT neuron_ledger_once UNIQUE (user_id, reason, source_ref)
);
CREATE INDEX neuron_ledger_user_created_idx ON public.neuron_ledger (user_id, created_at DESC);
CREATE INDEX neuron_ledger_created_idx ON public.neuron_ledger (created_at);
GRANT SELECT ON public.neuron_ledger TO authenticated;
GRANT ALL ON public.neuron_ledger TO service_role;
ALTER TABLE public.neuron_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own neuron ledger" ON public.neuron_ledger FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.neuron_tier(p_total integer) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN p_total >= 1500 THEN 'Crowned Intellect' WHEN p_total >= 700 THEN 'Consultant' WHEN p_total >= 300 THEN 'Resident' ELSE 'Intern' END;
$$;
CREATE FUNCTION public.neuron_creator_tier(p_points integer, p_approved integer, p_of_year boolean) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN p_of_year THEN 'Creator of the Year' WHEN p_points >= 1500 THEN 'Official Creator' WHEN p_points >= 500 THEN 'Featured Creator' WHEN p_approved >= 1 THEN 'Creator' ELSE NULL END;
$$;

CREATE VIEW public.neuron_balances WITH (security_invoker = true) AS
  SELECT user_id,
    sum(points)::integer AS balance,
    coalesce(sum(points) FILTER (WHERE reason <> 'redemption'), 0)::integer AS earned,
    coalesce(sum(points) FILTER (WHERE reason IN ('creator_content','creator_views')), 0)::integer AS creator_points,
    public.neuron_tier(coalesce(sum(points) FILTER (WHERE reason <> 'redemption'), 0)::integer) AS tier
  FROM public.neuron_ledger GROUP BY user_id;
GRANT SELECT ON public.neuron_balances TO authenticated, service_role;

CREATE FUNCTION public.award_neurons(p_user uuid, p_points integer, p_reason text, p_source_ref text, p_created_by text DEFAULT 'system', p_note text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref, created_by, note)
  VALUES (p_user, p_points, p_reason, p_source_ref, coalesce(p_created_by, 'system'), p_note)
  ON CONFLICT ON CONSTRAINT neuron_ledger_once DO NOTHING RETURNING id INTO v_id;
  RETURN v_id IS NOT NULL;
END $$;

-- Automatic awards from payments. Errors never block a payment update.
CREATE FUNCTION public.neurons_on_br_order() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_referrer uuid; v_net integer;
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
        PERFORM public.award_neurons(NEW.buyer_id, -50, 'br_paid_reversal', NEW.id::text);
        SELECT referred_by INTO v_referrer FROM public.registration_credentials WHERE user_id = NEW.buyer_id;
        IF v_referrer IS NOT NULL AND EXISTS (SELECT 1 FROM public.neuron_ledger WHERE user_id = v_referrer AND reason = 'referral' AND source_ref = NEW.buyer_id::text) THEN
          PERFORM public.award_neurons(v_referrer, -50, 'referral_reversal', NEW.buyer_id::text);
        END IF;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_br_order failed: %', SQLERRM;
  END;
  RETURN NEW;
END $$;
CREATE TRIGGER neurons_br_order AFTER INSERT OR UPDATE OF status ON public.basic_registration_orders FOR EACH ROW EXECUTE FUNCTION public.neurons_on_br_order();

CREATE FUNCTION public.neurons_on_booking() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    IF NEW.kind = 'event' AND NEW.status IN ('paid','confirmed') AND (TG_OP = 'INSERT' OR OLD.status NOT IN ('paid','confirmed')) THEN
      PERFORM public.award_neurons(NEW.buyer_id, 20, 'event_registration', NEW.item_slug);
    ELSIF TG_OP = 'UPDATE' AND NEW.kind = 'event' AND OLD.status IN ('paid','confirmed') AND NEW.status IN ('refunded','cancelled') THEN
      IF EXISTS (SELECT 1 FROM public.neuron_ledger WHERE user_id = NEW.buyer_id AND reason = 'event_registration' AND source_ref = NEW.item_slug)
         AND NOT EXISTS (SELECT 1 FROM public.festival_bookings WHERE buyer_id = NEW.buyer_id AND kind = 'event' AND item_slug = NEW.item_slug AND status IN ('paid','confirmed') AND id <> NEW.id) THEN
        PERFORM public.award_neurons(NEW.buyer_id, -20, 'event_registration_reversal', NEW.item_slug);
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'neurons_on_booking failed: %', SQLERRM;
  END;
  RETURN NEW;
END $$;
CREATE TRIGGER neurons_booking AFTER INSERT OR UPDATE OF status ON public.festival_bookings FOR EACH ROW EXECUTE FUNCTION public.neurons_on_booking();

-- Credit registrations that were already paid.
INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref)
  SELECT DISTINCT ON (buyer_id) buyer_id, 50, 'br_paid', id::text FROM public.basic_registration_orders WHERE status = 'paid' ORDER BY buyer_id, paid_at NULLS LAST, created_at
  ON CONFLICT ON CONSTRAINT neuron_ledger_once DO NOTHING;
INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref)
  SELECT DISTINCT buyer_id, 20, 'event_registration', item_slug FROM public.festival_bookings WHERE kind = 'event' AND status IN ('paid','confirmed')
  ON CONFLICT ON CONSTRAINT neuron_ledger_once DO NOTHING;

-- Referral claim
CREATE FUNCTION public.claim_neuron_referral(p_user uuid, p_code text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_ref uuid; v_back uuid;
BEGIN
  SELECT user_id, referred_by INTO v_ref, v_back FROM public.registration_credentials WHERE referral_code = upper(trim(p_code));
  IF v_ref IS NULL THEN RETURN 'invalid'; END IF;
  IF v_ref = p_user OR v_back = p_user THEN RETURN 'self'; END IF;
  IF EXISTS (SELECT 1 FROM public.basic_registration_orders WHERE buyer_id = p_user AND status = 'paid') THEN RETURN 'too_late'; END IF;
  UPDATE public.registration_credentials SET referred_by = v_ref WHERE user_id = p_user AND referred_by IS NULL;
  IF NOT FOUND THEN RETURN 'already'; END IF;
  RETURN 'ok';
END $$;

-- Creator and social submissions
CREATE TABLE public.neuron_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('creator','social')),
  content_type text NOT NULL CHECK (content_type IN ('reel','collab_post','vlog','promo','meme','photo','youtube_recap','social_post')),
  url text NOT NULL CHECK (url ~ '^https://' AND char_length(url) <= 500),
  referral_link text CHECK (referral_link IS NULL OR char_length(referral_link) <= 500),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  featured boolean NOT NULL DEFAULT false,
  view_bracket integer NOT NULL DEFAULT 0 CHECK (view_bracket IN (0, 1000, 10000, 50000)),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  CONSTRAINT neuron_submissions_once UNIQUE (user_id, url),
  CONSTRAINT neuron_submissions_kind_type CHECK ((kind = 'social') = (content_type = 'social_post'))
);
CREATE INDEX neuron_submissions_status_idx ON public.neuron_submissions (status, created_at);
GRANT SELECT ON public.neuron_submissions TO authenticated;
GRANT ALL ON public.neuron_submissions TO service_role;
ALTER TABLE public.neuron_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own neuron submissions" ON public.neuron_submissions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.review_neuron_submission(p_id uuid, p_approve boolean, p_featured boolean, p_admin text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.neuron_submissions; v_pts integer;
BEGIN
  SELECT * INTO s FROM public.neuron_submissions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF s.status <> 'pending' THEN RETURN 'already_reviewed'; END IF;
  IF NOT p_approve THEN
    UPDATE public.neuron_submissions SET status = 'rejected', reviewed_at = now() WHERE id = p_id;
    RETURN 'rejected';
  END IF;
  IF s.kind = 'social' THEN
    IF NOT public.award_neurons(s.user_id, 20, 'social_post', to_char(s.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD'), p_admin, s.url) THEN RETURN 'daily_limit'; END IF;
  ELSE
    v_pts := CASE s.content_type WHEN 'reel' THEN 50 WHEN 'collab_post' THEN 100 WHEN 'vlog' THEN 150 WHEN 'promo' THEN 75
      WHEN 'meme' THEN CASE WHEN p_featured THEN 100 ELSE 30 END
      WHEN 'photo' THEN CASE WHEN p_featured THEN 50 ELSE 0 END
      WHEN 'youtube_recap' THEN 200 ELSE 0 END;
    IF v_pts > 0 THEN PERFORM public.award_neurons(s.user_id, v_pts, 'creator_content', s.id::text, p_admin, s.url); END IF;
  END IF;
  UPDATE public.neuron_submissions SET status = 'approved', featured = coalesce(p_featured, false), reviewed_at = now() WHERE id = p_id;
  RETURN 'approved';
END $$;

CREATE FUNCTION public.set_neuron_view_bonus(p_id uuid, p_bracket integer, p_admin text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.neuron_submissions; v_new integer; v_old integer;
BEGIN
  SELECT * INTO s FROM public.neuron_submissions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF s.kind <> 'creator' OR s.status <> 'approved' THEN RETURN 'not_approved'; END IF;
  IF p_bracket NOT IN (1000, 10000, 50000) THEN RETURN 'invalid'; END IF;
  IF p_bracket <= s.view_bracket THEN RETURN 'unchanged'; END IF;
  v_new := CASE p_bracket WHEN 1000 THEN 50 WHEN 10000 THEN 150 ELSE 300 END;
  SELECT coalesce(sum(points), 0) INTO v_old FROM public.neuron_ledger WHERE user_id = s.user_id AND reason = 'creator_views' AND source_ref LIKE s.id::text || ':%';
  PERFORM public.award_neurons(s.user_id, v_new - v_old, 'creator_views', s.id::text || ':' || p_bracket, p_admin, NULL);
  UPDATE public.neuron_submissions SET view_bracket = p_bracket WHERE id = p_id;
  RETURN 'ok';
END $$;

-- Rewards catalogue and redemptions
CREATE TABLE public.neuron_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  category text NOT NULL DEFAULT 'Goodies' CHECK (char_length(category) BETWEEN 1 AND 60),
  image_url text CHECK (image_url IS NULL OR image_url ~ '^https://'),
  cost integer NOT NULL CHECK (cost > 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.neuron_rewards TO anon, authenticated;
GRANT ALL ON public.neuron_rewards TO service_role;
ALTER TABLE public.neuron_rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active rewards" ON public.neuron_rewards FOR SELECT TO anon, authenticated USING (active);

CREATE TABLE public.neuron_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reward_id uuid NOT NULL REFERENCES public.neuron_rewards(id),
  reward_name text NOT NULL,
  cost integer NOT NULL CHECK (cost > 0),
  code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'issued' CHECK (status IN ('issued','used')),
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);
CREATE INDEX neuron_redemptions_user_idx ON public.neuron_redemptions (user_id, created_at DESC);
CREATE INDEX neuron_redemptions_reward_idx ON public.neuron_redemptions (reward_id);
GRANT SELECT ON public.neuron_redemptions TO authenticated;
GRANT ALL ON public.neuron_redemptions TO service_role;
ALTER TABLE public.neuron_redemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own neuron redemptions" ON public.neuron_redemptions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.redeem_neuron_reward(p_user uuid, p_reward uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.neuron_rewards; v_balance integer; v_id uuid := gen_random_uuid(); v_code text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text, 0));
  SELECT * INTO r FROM public.neuron_rewards WHERE id = p_reward FOR UPDATE;
  IF NOT FOUND OR NOT r.active THEN RETURN jsonb_build_object('result', 'unavailable'); END IF;
  IF r.stock <= 0 THEN RETURN jsonb_build_object('result', 'out_of_stock'); END IF;
  SELECT coalesce(sum(points), 0) INTO v_balance FROM public.neuron_ledger WHERE user_id = p_user;
  IF v_balance < r.cost THEN RETURN jsonb_build_object('result', 'insufficient'); END IF;
  v_code := 'RW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  UPDATE public.neuron_rewards SET stock = stock - 1 WHERE id = p_reward;
  INSERT INTO public.neuron_redemptions (id, user_id, reward_id, reward_name, cost, code) VALUES (v_id, p_user, p_reward, r.name, r.cost, v_code);
  INSERT INTO public.neuron_ledger (user_id, points, reason, source_ref, note) VALUES (p_user, -r.cost, 'redemption', v_id::text, r.name);
  RETURN jsonb_build_object('result', 'ok', 'code', v_code, 'id', v_id);
END $$;

CREATE FUNCTION public.use_neuron_redemption(p_code text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.neuron_redemptions;
BEGIN
  SELECT * INTO d FROM public.neuron_redemptions WHERE code = upper(trim(p_code)) FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result', 'invalid'); END IF;
  IF d.status = 'used' THEN RETURN jsonb_build_object('result', 'already_used', 'reward', d.reward_name, 'user_id', d.user_id, 'at', d.used_at); END IF;
  UPDATE public.neuron_redemptions SET status = 'used', used_at = now() WHERE id = d.id RETURNING * INTO d;
  RETURN jsonb_build_object('result', 'ok', 'reward', d.reward_name, 'user_id', d.user_id, 'at', d.used_at);
END $$;

-- Event feedback
CREATE TABLE public.neuron_event_feedback (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_slug text NOT NULL CHECK (char_length(event_slug) BETWEEN 1 AND 100),
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL DEFAULT '' CHECK (char_length(comment) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, event_slug)
);
GRANT SELECT ON public.neuron_event_feedback TO authenticated;
GRANT ALL ON public.neuron_event_feedback TO service_role;
ALTER TABLE public.neuron_event_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own event feedback" ON public.neuron_event_feedback FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

-- Public, privacy-safe reads (name, college and points only)
CREATE FUNCTION public.neuron_leaderboard(p_track text DEFAULT 'overall') RETURNS TABLE (place bigint, name text, college text, points integer, tier text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT row_number() OVER (ORDER BY t.pts DESC, t.first_at), coalesce(nullif(trim(p.full_name), ''), 'Festival member'), coalesce(nullif(trim(p.college), ''), '—'), t.pts, public.neuron_tier(t.earned)
  FROM (
    SELECT user_id,
      coalesce(sum(points) FILTER (WHERE reason <> 'redemption' AND (p_track <> 'creators' OR reason IN ('creator_content','creator_views'))), 0)::integer AS pts,
      coalesce(sum(points) FILTER (WHERE reason <> 'redemption'), 0)::integer AS earned,
      min(created_at) AS first_at
    FROM public.neuron_ledger GROUP BY user_id
  ) t JOIN public.profiles p ON p.id = t.user_id
  WHERE t.pts > 0 ORDER BY t.pts DESC, t.first_at LIMIT 50;
$$;

CREATE FUNCTION public.neuron_college_leaderboard() RETURNS TABLE (place bigint, college text, points integer, members integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT row_number() OVER (ORDER BY c.pts DESC, c.name), c.name, c.pts, c.members FROM (
    SELECT min(trim(p.college)) AS name, sum(t.earned)::integer AS pts, count(*)::integer AS members
    FROM (SELECT user_id, coalesce(sum(points) FILTER (WHERE reason <> 'redemption'), 0) AS earned FROM public.neuron_ledger GROUP BY user_id) t
    JOIN public.profiles p ON p.id = t.user_id
    WHERE t.earned > 0 AND nullif(trim(p.college), '') IS NOT NULL
    GROUP BY lower(regexp_replace(trim(p.college), '\s+', ' ', 'g'))
  ) c ORDER BY c.pts DESC, c.name LIMIT 50;
$$;

CREATE FUNCTION public.neuron_creators_wall() RETURNS TABLE (id uuid, name text, college text, content_type text, url text, featured boolean, creator_tier text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, coalesce(nullif(trim(p.full_name), ''), 'Festival member'), coalesce(nullif(trim(p.college), ''), '—'), s.content_type, s.url, s.featured,
    public.neuron_creator_tier(
      (SELECT coalesce(sum(l.points), 0)::integer FROM public.neuron_ledger l WHERE l.user_id = s.user_id AND l.reason IN ('creator_content','creator_views')),
      1, coalesce(c.creator_of_year, false)),
    s.created_at
  FROM public.neuron_submissions s JOIN public.profiles p ON p.id = s.user_id LEFT JOIN public.registration_credentials c ON c.user_id = s.user_id
  WHERE s.kind = 'creator' AND s.status = 'approved' ORDER BY s.featured DESC, s.reviewed_at DESC LIMIT 200;
$$;

CREATE FUNCTION public.neuron_fraud_watch(p_threshold integer DEFAULT 300) RETURNS TABLE (user_id uuid, name text, user_code text, points integer, entries integer, latest timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.user_id, p.full_name, c.user_code, t.pts, t.entries, t.latest FROM (
    SELECT user_id, sum(points)::integer AS pts, count(*)::integer AS entries, max(created_at) AS latest
    FROM public.neuron_ledger WHERE points > 0 AND created_at > now() - interval '24 hours' GROUP BY user_id
  ) t JOIN public.profiles p ON p.id = t.user_id LEFT JOIN public.registration_credentials c ON c.user_id = t.user_id
  WHERE t.pts >= p_threshold ORDER BY t.pts DESC LIMIT 100;
$$;

REVOKE ALL ON FUNCTION public.gen_referral_code(), public.award_neurons(uuid, integer, text, text, text, text), public.neurons_on_br_order(), public.neurons_on_booking(), public.claim_neuron_referral(uuid, text), public.review_neuron_submission(uuid, boolean, boolean, text), public.set_neuron_view_bonus(uuid, integer, text), public.redeem_neuron_reward(uuid, uuid), public.use_neuron_redemption(text), public.neuron_fraud_watch(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gen_referral_code(), public.award_neurons(uuid, integer, text, text, text, text), public.claim_neuron_referral(uuid, text), public.review_neuron_submission(uuid, boolean, boolean, text), public.set_neuron_view_bonus(uuid, integer, text), public.redeem_neuron_reward(uuid, uuid), public.use_neuron_redemption(text), public.neuron_fraud_watch(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.neuron_leaderboard(text), public.neuron_college_leaderboard(), public.neuron_creators_wall() TO anon, authenticated, service_role;

-- Starter catalogue (placeholder costs and stock, editable in admin)
INSERT INTO public.neuron_rewards (name, description, category, cost, stock, sort_order) VALUES
  ('Lucky draw entry', 'One entry into the Cerebrexia ''27 lucky draw.', 'Lucky draw', 100, 500, 1),
  ('Food coupon', 'One food stall coupon, redeemable at the fest food court.', 'Food', 150, 100, 2),
  ('Sponsor goodie', 'A goodie from one of our sponsor stalls.', 'Sponsor goodies', 200, 100, 3),
  ('Fest merch', 'Official Cerebrexia ''27 merchandise.', 'Merch', 400, 50, 4);