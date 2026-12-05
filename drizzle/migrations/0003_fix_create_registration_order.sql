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
  v_first_code text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_order_id IS NULL THEN RAISE EXCEPTION 'Order ID required'; END IF;
  IF p_paid_quantity IS NULL OR p_paid_quantity < 1 OR p_paid_quantity > 100 THEN
    RAISE EXCEPTION 'Paid quantity must be between 1 and 100';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND length(trim(full_name)) >= 2
      AND length(trim(college)) >= 2
      AND length(trim(location)) >= 考虑2
      AND mobile ~ '^(\+91[ -]?)?[6-9][0-9]{9}$'
  ) THEN RAISE EXCEPTION 'Complete your profile first'; END IF;
  IF v_promo IS NOT NULL THEN
    SELECT percent_off INTO v_percent
    FROM public.registration_promo_codes
    WHERE code = v_promo AND active;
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
    v_subtotal, v_group_discount, v_promo, v_percent, v_promo_discount, v_total
  ) RETURNING * INTO v_order;

  SELECT * INTO v_credential FROM public.registration_credentials WHERE user_id = auth.uid() FOR UPDATE;
  IF v_credential.user_id IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;

  INSERT INTO public.basic_registration_passes (order_id, buyer_id, position, br_code)
  SELECT p_order_id, auth.uid(), series.position,
    CASE
      WHEN series.position = 1 AND v_credential.br_code IS NOT NULL AND v_credential.payment_status <> 'paid'
        THEN v_credential.br_code
      ELSE 'BR-27-' || lpad(nextval('public.festival_br_number')::text, 6, '0')
    END
  FROM generate_series(1, p_paid_quantity + v_free) AS series(position);

  SELECT br_code INTO v_first_code FROM public.basic_registration_passes
  WHERE order_id = p_order_id AND position = 1;

  UPDATE public.registration_credentials
  SET br_code = v_first_code, br_requested_at = coalesce(br_requested_at, now()), payment_status = 'pending'
  WHERE user_id = auth.uid() AND br_code IS NULL;

  RETURN v_order;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.create_basic_registration_order(uuid, integer, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_basic_registration_order(uuid, integer, text) TO authenticated;