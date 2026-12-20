ALTER POLICY "Owners can view their own reservations" ON public.reservations
  USING ((select auth.uid()) = user_id);
ALTER POLICY "Owners can create their own reservations" ON public.reservations
  WITH CHECK ((select auth.uid()) = user_id);