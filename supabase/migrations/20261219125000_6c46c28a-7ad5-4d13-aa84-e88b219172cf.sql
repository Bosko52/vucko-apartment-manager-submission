CREATE TABLE public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  guest_name text NOT NULL CHECK (char_length(btrim(guest_name)) BETWEEN 1 AND 100),
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL CHECK (guests BETWEEN 1 AND 20),
  total_price numeric(10,2) NOT NULL CHECK (total_price >= 0 AND total_price <= 1000000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reservations_dates_check CHECK (check_out > check_in)
);

CREATE INDEX reservations_user_created_idx ON public.reservations (user_id, created_at DESC);

REVOKE ALL ON public.reservations FROM anon, authenticated;
GRANT SELECT, INSERT ON public.reservations TO authenticated;

ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their own reservations"
  ON public.reservations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Owners can create their own reservations"
  ON public.reservations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);