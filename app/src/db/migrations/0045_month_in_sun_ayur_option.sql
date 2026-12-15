-- A Month in the Sun shows to every guest; its Ayurveda treatments become an option (Dulan, 2026-12-11 and 2026-12-13).
-- Plans and bookings saved before are not marked "with Ayurveda" (Dulan, 2026-12-13: no guest uses the system yet).
-- The card words no longer promise Ayurveda; the treatment price stays on the trip (ticked with the Ayurveda tile or on the trip page).
UPDATE "trips" SET "plain_line" = 'easy days, three beach weeks, Ayurveda if you like',
  "lead" = 'Four weeks away from the cold: easy days in the hills, then three slow weeks by the sea, with Ayurveda if you like.',
  "start_stops" = ARRAY['Kandy','Tea hills','Tangalle','Two beach weeks']::text[]
WHERE "slug" = 'winter-sun';
