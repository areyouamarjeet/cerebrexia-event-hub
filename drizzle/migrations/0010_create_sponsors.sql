CREATE TABLE public.sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  tier text NOT NULL DEFAULT 'Sponsor' CHECK (char_length(tier) BETWEEN 1 AND 60),
  image_url text NOT NULL CHECK (image_url ~ '^https://'),
  website_url text CHECK (website_url IS NULL OR website_url ~ '^https://'),
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sponsors TO anon, authenticated;
GRANT ALL ON public.sponsors TO service_role;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active sponsors" ON public.sponsors FOR SELECT TO anon, authenticated USING (active);