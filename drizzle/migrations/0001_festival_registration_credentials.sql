CREATE SEQUENCE public.festival_user_number;
CREATE SEQUENCE public.festival_br_number;
CREATE TABLE public.registration_credentials (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 user_code text NOT NULL UNIQUE DEFAULT ('CRX-26-' || lpad(nextval('public.festival_user_number')::text, 6, '0')),
 br_code text UNIQUE,
 br_requested_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.registration_credentials TO authenticated;
GRANT ALL ON public.registration_credentials TO service_role;
GRANT ALL ON SEQUENCE public.festival_user_number, public.festival_br_number TO service_role;
ALTER TABLE public.registration_credentials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own registration credentials" ON public.registration_credentials FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.create_registration_credentials() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.registration_credentials(user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.create_registration_credentials() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER profile_registration_credentials AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.create_registration_credentials();
INSERT INTO public.registration_credentials(user_id) SELECT id FROM public.profiles ON CONFLICT (user_id) DO NOTHING;
CREATE FUNCTION public.request_basic_registration() RETURNS public.registration_credentials LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result public.registration_credentials;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND length(trim(full_name)) >= 2 AND length(trim(college)) >= 2 AND length(trim(location)) >= 2 AND mobile ~ '^(\+91[ -]?)?[6-9][0-9]{9}$') THEN RAISE EXCEPTION 'Complete your profile first'; END IF;
 UPDATE public.registration_credentials SET br_code = 'BR-26-' || lpad(nextval('public.festival_br_number')::text, 6, '0'), br_requested_at = now() WHERE user_id = auth.uid() AND br_code IS NULL;
 SELECT * INTO result FROM public.registration_credentials WHERE user_id = auth.uid();
 IF result.user_id IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.request_basic_registration() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_basic_registration() TO authenticated, service_role;