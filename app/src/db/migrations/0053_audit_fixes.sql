-- Expert audit of 60 Kotiya plans (Dulan, 2026-12-14). Same data as the seed; safe to run twice; nothing happens on an empty database.
-- 6. Mulkirigala (about 500 steps) is a hard climb: it comes off for "No hard climbs" guests.
UPDATE "experiences" SET "effort" = 'Hard' WHERE "id" = 'mulkirigala';
--> statement-breakpoint
-- 5. Swimming at Unawatuna's palm beach and surfing at Hiriketiya: Nov–Apr (the south-west sea is rough May–Oct).
UPDATE "experiences" SET "months" = ARRAY[10,11,0,1,2,3]::smallint[], "best_months" = 'Nov–Apr' WHERE "id" IN ('unawatuna-jungle-beach', 'hiriketiya');
--> statement-breakpoint
-- 7. Slow Coast Healing is an Ayurveda taster (3 treatment days).
UPDATE "trips" SET "treatment_label" = 'Ayurveda taster, 3 days', "best_for" = 'a short Ayurveda taster by the sea', "pick_this_if" = 'you want to try Ayurveda but have only one week',
  "lead" = 'One slow week and two hotels: a 3-day Ayurveda taster by the river in Bentota, a boat through the mangroves, then Galle Fort and yoga by the sea.',
  "start_stops" = ARRAY['Doctor''s consultation','3-day Ayurveda taster','Galle Fort','Yoga']::text[] WHERE "slug" = 'slow-coast-healing';
--> statement-breakpoint
UPDATE "trip_days" SET "title" = 'An Ayurveda taster by the river, and a boat through the mangroves' WHERE "trip_slug" = 'slow-coast-healing' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
-- 8. Rapids, Peaks & Mist: not in Oct–Nov (heavy rain in the hills): its own season type R.
INSERT INTO "season_types" ("code", "great_months", "ok_months", "ok_note", "bad_note")
SELECT 'R', ARRAY[11,0,1,2,3]::smallint[], ARRAY[4]::smallint[], 'Some rain is possible this month', 'Heavy rain in the hills and on the south coast. Try a Jun–Sep trip'
WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist') AND NOT EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'R');
--> statement-breakpoint
UPDATE "trips" SET "season_type" = 'R' WHERE "slug" = 'rapids-peaks-mist' AND EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'R');
--> statement-breakpoint
-- No extra on the landing day (rule of 2026-12-13): Ride the Waves' first day no longer offers rafting on the way.
UPDATE "trip_days" SET "place_text" = 'Airport to Kandy', "title" = 'Land, then up to the hills', "effort" = 'Easy', "add_ons" = '{}' WHERE "trip_slug" = 'surf-chill' AND "variant" IN ('w', 's') AND "position" = 0;
