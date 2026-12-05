CREATE TABLE public.festival_configuration (id text PRIMARY KEY DEFAULT 'site' CHECK (id = 'site'), config jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.festival_configuration TO anon, authenticated;
GRANT ALL ON public.festival_configuration TO service_role;
ALTER TABLE public.festival_configuration ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public festival catalogue" ON public.festival_configuration FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.festival_configuration (id, config) VALUES ('site', '{"brFee":2000,"stayFee":150,"events":[]}'::jsonb);
ALTER TABLE public.registration_promo_codes ADD COLUMN discount_type text NOT NULL DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'amount')), ADD COLUMN amount_off numeric(12,2) NOT NULL DEFAULT 0 CHECK (amount_off >= 0);