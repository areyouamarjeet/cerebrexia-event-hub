COMMENT ON FUNCTION public.create_basic_registration_order(uuid, integer, text) IS 'DEPRECATED简便: replaced by the authenticated server-side Razorpay checkout workflow.';
COMMENT ON FUNCTION public.attach_basic_registration_razorpay_order(uuid, text) IS 'DEPRECATED: Razorpay order attachment is handled by the authenticated server workflow.';
COMMENT ON FUNCTION public.mark_basic_registration_order_paid(uuid, text) IS 'DEPRECATED: verified payment fulfillment is handled by the server workflow.';
REVOKE ALL ON FUNCTION public.create_basic_registration_order(uuid, integer, text) FROM public, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.attach_basic_registration_razorpay_order(uuid, text) FROM public, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.mark_basic_registration_order_paid(uuid, text) FROM public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.issue_registration_br_codes(p_count integer)
RETURNS SETOF text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT 'BR-27-' || lpad(nextval('public.festival_br_number')::text, 6, '0')
  FROM generate_series(1, greatest(0, least(coalesce(p_count, 0), 110)));
$function$;
REVOKE ALL ON FUNCTION public.issue_registration_br_codes(integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_registration_br_codes(integer) TO service_role;