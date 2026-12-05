CREATE TABLE public.festival_bookings (
 id uuid PRIMARY KEY,
 buyer_id uuid NOT NULL REFERENCES public.profiles(id),
 kind text NOT NULL CHECK (kind IN ('event','accommodation')),
 item_slug text NOT NULL,
 item_title text NOT NULL,
 answers jsonb NOT NULL DEFAULT '{}'::jsonb,
 total_paise integer NOT NULL CHECK(total_paise >= 100),
 currency text NOT NULL DEFAULT 'INR' CHECK(currency='INR'),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid')),
 razorpay_order_id text UNIQUE,
 paid_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.festival_bookings TO authenticated;
GRANT ALL ON public.festival_bookings TO service_role;
ALTER TABLE public.festival_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own festival bookings" ON public.festival_bookings FOR SELECT TO authenticated USING (buyer_id=auth.uid());
CREATE POLICY "Upload own registration ID" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='registration-id-proofs' AND (storage.foldername(name))[1]=auth.uid()::text);
CREATE POLICY "Read own registration ID" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='registration-id-proofs' AND (storage.foldername(name))[1]=auth.uid()::text);
