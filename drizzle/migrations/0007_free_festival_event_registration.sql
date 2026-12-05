ALTER TABLE public.festival_bookings DROP CONSTRAINT festival_bookings_total_paise_check;
ALTER TABLE public.festival_bookings ADD CONSTRAINT festival_bookings_total_paise_check CHECK(total_paise >= 0);
ALTER TABLE public.festival_bookings DROP CONSTRAINT festival_bookings_status_check;
ALTER TABLE public.festival_bookings ADD CONSTRAINT festival_bookings_status_check CHECK(status IN ('pending','paid','confirmed'));