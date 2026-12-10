-- The site-wide announcement banner was removed from the app; drop its column.
alter table public.restaurant_settings drop column if exists announcement;
