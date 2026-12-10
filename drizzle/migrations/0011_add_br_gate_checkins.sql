CREATE TABLE public.br_gate_checkins (
  pass_id uuid NOT NULL REFERENCES public.basic_registration_passes(id),
  night text NOT NULL CHECK (night IN ('opening', 'star', 'pro')),
  scanned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pass_id, night)
);
GRANT ALL ON public.br_gate_checkins TO service_role;
ALTER TABLE public.br_gate_checkins ENABLE ROW LEVEL SECURITY;