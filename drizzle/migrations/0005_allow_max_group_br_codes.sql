CREATE OR REPLACE FUNCTION public.issue_registration_br_codes(p_count integer)
RETURNS SETOF text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT 'BR-27-' || lpad(nextval('public.festival_br_number')::text, 6, '0')
  FROM generate_series(1, greatest(0, least(coalesce(p_count, 0), 111)));
$function$;
REVOKE ALL ON FUNCTION public.issue_registration_br_codes(integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_registration_br_codes(integer) TO service_role;
COMMENT ON FUNCTION public.create_basic_registration_order(uuid, integer, text) IS 'DEPRECATED: replaced by the authenticated server-side Razorpay checkout workflow.';