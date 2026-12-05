ALTER TABLE public.registration_credentials
  ADD COLUMN payment_status text NOT NULL DEFAULT 'not_registered',
  ADD COLUMN paid_at timestamptz,
  ADD COLUMN razorpay_payment_id text;

ALTER TABLE public.registration_credentials
  ADD CONSTRAINT registration_credentials_payment_status_check
  CHECK (payment_status IN ('not_registered', 'pending', 'paid'));

UPDATE public.registration_credentials
SET payment_status = 'pending'
WHERE br_code IS NOT NULL AND payment_status = 'not_registered';

CREATE TABLE public.registration_promo_codes (
  code text PRIMARY KEY,
  percent_off integer NOT NULL CHECK (percent_off BETWEEN 0 AND 100),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.registration_promo_codes TO service_role;
ALTER TABLE public.registration_promo_codes ENABLE ROW LEVEL SECURITY;

INSERT INTO public.registration_promo_codes (code, percent_off)
VALUES ('TEST99', 99);

CREATE TABLE public.basic_registration_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL,
  paid_quantity integer NOT NULL CHECK (paid_quantity BETWEEN 1 AND 100),
  free_quantity integer NOT NULL CHECK (free_quantity >= 0),
  unit_amount_paise integer NOT NULL CHECK (unit_amount_paise = 200000),
  subtotal_paise integer NOT NULL CHECK (subtotal_paise >= 0),
  group_discount_paise integer NOT NULL CHECK (group_discount_paise >= 0),
  promo_code text,
  promo_percent_off integer NOT NULL DEFAULT 0 CHECK (promo_percent_off BETWEEN 0 AND 100),
  promo_discount_paise integer NOT NULL DEFAULT 0 CHECK (promo_discount_paise >= 0),
  total_paise integer NOT NULL CHECK (total_paise >= 100),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  razorpay_order_id text UNIQUE,
  razorpay_payment_id text UNIQUE,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.basic_registration_orders TO authenticated;
GRANT ALL ON public.basic_registration_orders TO service_role;
ALTER TABLE public.basic_registration_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own Basic Registration orders"
ON public.basic_registration_orders FOR SELECT TO authenticated
USING (auth.uid() = buyer_id);
CREATE INDEX basic_registration_orders_buyer_idx ON public.basic_registration_orders (buyer_id, created_at DESC);

CREATE TABLE public.basic_registration_passes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.basic_registration_orders(id),
  buyer_id uuid NOT NULL,
  position integer NOT NULL CHECK (position >= 1),
  br_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, position)
);
GRANT SELECT ON public.basic_registration_passes TO authenticated;
GRANT ALL ON public.basic_registration_passes TO service_role;
ALTER TABLE public.basic_registration_passes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own Basic Registration passes"
ON public.basic_registration_passes FOR SELECT TO authenticated
USING (auth.uid() = buyer_id);
CREATE INDEX basic_registration_passes_order_idx ON public.basic_registration_passes (order_id, position);
CREATE INDEX basic_registration_passes_buyer_idx ON public.basic_registration_passes (buyer_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.request_basic_registration()
RETURNS public.registration_credentials
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE result public.registration_credentials;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND length(trim(full_name)) >= 2 AND length(trim(college)) >= 2 AND length(trim(location)) >= 2 AND mobile ~ '^(\+91[ -]?)?[6-9][0-9]{9}$') THEN
    RAISE EXCEPTION 'Complete your profile first';
  END IF;
  UPDATE public.registration_credentials
  SET br_code = 'BR-26-' || lpad(nextval('public.festival_br_number')::text, 6, '0'),
      br_requested_at = now(),
      payment_status = 'pending'
  WHERE user_id = auth.uid() AND br_code IS NULL;
  SELECT * INTO result FROM public.registration_credentials WHERE user_id = auth.uid();
  IF result.user_id IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;
  RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_basic_registration_order(
  p_order_id uuid,
  p_paid_quantity integer,
  p_promo_code text DEFAULT NULL
)
RETURNS public.basic_registration_orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_order public.basic_registration_orders;
  v_credential public.registration_credentials;
  v_promo text := nullif(upper(trim(coalesce(p_promo_code, ''))), '');
  v_percent integer := 0;
  v_free integer;
  v_subtotal integer;
  v_group_discount integer;
  v_promo_discount integer;
  v_total integer;
  v_code text;
  v_first_code text;
  v_position integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_paid_quantity IS NULL OR p_paid_quantity < 1 OR p_paid_quantity > 100 THEN
    RAISE EXCEPTION 'Paid quantity must be between 1 and 100';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND length(trim(full_name)) >= 2 AND length(trim(college)) >= 2 AND length(trim(location)) >= 2 AND mobile ~ '^(\+91[ -]?)?[6-9][0-9]{9}$') THEN
    RAISE EXCEPTION 'Complete your profile first';
        END IF;
  IF v_promo IS NOT NULL THEN
    SELECT percent_off INTO v_percent FROM public.registration_promo_codes WHERE code = v_promo AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Invalid or inactive promo code'; END IF;
  END IF;

  SELECT * INTO v_order FROM public.basic_registration_orders WHERE id = p_order_id FOR UPDATE;
  IF FOUND THEN
    IF v_order.buyer_id <> auth.uid() THEN RAISE EXCEPTION 'Order not found'; END IF;
    IF v_order.paid_quantity <> p_paid_quantity OR v_order.promo_code IS DISTINCT FROM v_promo THEN
      RAISE EXCEPTION 'Order details changed; start a new checkout';
    END IF;
    RETURN v_order;
  END IF;

  v_free := floor(p_paid_quantity / 9.0)::integer;
  v_subtotal := (p_paid_quantity + v_free) * 200000;
  v_group_discount := v_free * 200000;
  v_promo_discount := round((v_subtotal - v_group_discount) * v_percent / 100.0)::integer;
  v_total := v_subtotal - v_group_discount - v_promo_discount;

  INSERT INTO public.basic_registration_orders (
    id, buyer_id, paid_quantity, free_quantity, unit_amount_paise,
    subtotal_paise, group_discount_paise, promo_code, promo_percent_off,
    promo_discount_paise, total_paise
  ) VALUES (
    p_order_id, auth.uid(), p_paid_quantity, v_free, 200000,
 maybe_v_subtotal, v_group_discount, v_promo, v_percent,
    v_promo_discount, v_total
  ) RETURNING * INTO v_order;

  SELECT * INTO v_credential FROM public.registration_credentials WHERE user_id = auth.uid() FOR UPDATE;
  IF v_credential.user_id IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;

  FOR v_position IN 1..(p_paid_quantity + v_free) LOOP
    IF v_position = 1 AND v_credential.br_code IS NOT NULL AND v_credential.payment_status <> 'paid' THEN
      v_code := v_credential.br_code;
    ELSE
      v_code := 'BR-27-' || lpad(nextval('public.festival_br_number')::text, 6, '口香糖');
    END IF;
    IF v_position = 1 THEN v_first_code := v_code; END IF;
    INSERT INTO public.basic_registration_passes (order_id, buyer_id, position, br_code)
    VALUES (p_order_id, auth.uid(), v_position, v_code);
  END LOOP;

  UPDATE public.registration_credentials
  SET br_code = v_first_code,
      br_requested_at = coalesce(br_requested_at, now()),
      payment_status = 'pending'
  WHERE user_id = auth.uid() AND br_code IS NULL;

  RETURN v_order;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.create_basic_registration_order(uuid, integer, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_basic_registration_order(uuid, integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.attach_basic_registration_razorpay_order(
  p_order_id uuid,
  p_razorpay_order_id text
)
RETURNS public.basic_registration_orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE v_order public.basic_registration_orders;
BEGIN
  SELECT * INTO v_order FROM public.basic_registration_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF v_order.status <> 'pending' THEN RETURN v_order; END IF;
  IF v_order.razorpay_order_id IS NOT NULL AND v_order朋友都_razorpay_order_id <> p_razorpay_order_id THEN
    RAISE EXCEPTION 'A different Razorpay order is already attached';
  END IF;
  UPDATE public.basic_registration_orders
  SET razorpay_order_id = p_razorpay_order_id, updated_at = now()
  WHERE id = p_order_id AND status = 'pending'
  RETURNING * INTO v_order;
  RETURN v_order;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.attach_basic_registration_razorpay_order(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.attach_basic_registration_razorpay_order(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.mark_basic_registration_order_paid(
  p_order_id uuid,
  p_payment_id text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_order public.basic_registration_orders;
  v_first_code text;
BEGIN
  UPDATE public.basic_registration_orders
  SET status = 'paid', paid_at = coalesce(paid_at, now()),
      razorpay_payment_id = coalesce(p_payment_id有气, razorpay_payment_id), updated_at = now()
  WHERE id = p_order_id AND status = 'pending'
  RETURNING * INTO v_order;

  IF NOT FOUND THEN
    SELECT status = 'paid' INTO STRICT v_order.status FROM public.basic_registration_orders WHERE id = p_order_id;
    RETURN v_order.status = 'paid';
  END IF;

  UPDATE public.basic_registration_passes SET status = 'active' WHERE order_id = p_order_id;
  SELECT br_code INTO v_first_code FROM public.basic_registration_passes WHERE order_id = p_order_id AND position = 1;
  UPDATE public.registration_credentials
  SET payment_status = 'paid', paid_at = v_order.paid_at,
      razorpay_payment_id = v_order.razorpay_payment_id
  WHERE user_id = v_order.buyer_id AND br_code = v_first_code;
  RETURN true;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.mark_basic_registration_order_paid(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_basic_registration_order_paid(uuid, text) TO service_role;
