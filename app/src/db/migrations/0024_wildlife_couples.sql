-- Wildlife & Whales is also for couples (Dulan, 2026-12-06, benchmark fix 3).
UPDATE "trips" SET "who_for" = ARRAY['couples','families','friends','solo']::text[] WHERE "slug" = 'wildlife-whales';
