-- The main feeling of each trip and when the first tile picks it ("good for"), Dulan 2026-12-14 (decisions.md; rules clean-up step 4).
-- The live database is not re-seeded, so this fills the existing trips.
ALTER TABLE "trips" ADD COLUMN "main_feel" text;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "good_for" jsonb DEFAULT '[]'::jsonb NOT NULL;
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'hist' WHERE "slug" IN ('the-classic', 'deep-dive', 'full-island', 'grand-island', 'culture-temples', 'kings-temples-tea', 'kandy-perahera', 'kandy-stopover', 'ramayana-trail');
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'tea' WHERE "slug" IN ('tea-hills-trains', 'hills-sea-breeze', 'slow-gentle');
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'wild' WHERE "slug" IN ('wildlife-whales', 'wildlife-birds', 'family-island', 'summer-family', 'little-trackers', 'christmas');
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'beach' WHERE "slug" IN ('beach-romance', 'surf-chill', 'green-season-east', 'summer-island', 'winter-sun');
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'adv' WHERE "slug" IN ('rapids-peaks-mist');
--> statement-breakpoint
UPDATE "trips" SET "main_feel" = 'ayur' WHERE "slug" IN ('ayurveda-retreat', 'culture-calm', 'slow-coast-healing');
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "ayur", "min": 21, "noMonth": true, "anyNights": true, "rank": 0}]'::jsonb WHERE "slug" = 'winter-sun';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "ayur", "min": 10, "max": 20, "months": [9, 10, 11, 0, 1, 2, 3], "noMonth": true, "anyNights": true, "home": true, "rank": 1}]'::jsonb WHERE "slug" = 'ayurveda-retreat';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "ayur", "min": 8, "max": 9, "months": [9, 10, 11, 0, 1, 2, 3], "noMonth": true, "anyNights": true, "rank": 2}]'::jsonb WHERE "slug" = 'culture-calm';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "ayur", "max": 7, "noMonth": true, "anyNights": true, "rank": 3}]'::jsonb WHERE "slug" = 'slow-coast-healing';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "honeymoon", "max": 6, "months": [9, 10, 11, 0, 1, 2, 3], "noMonth": true, "rank": 4}]'::jsonb WHERE "slug" = 'beach-romance';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "honeymoon", "min": 7, "max": 14, "months": [9, 10, 11, 0, 1, 2, 3], "noMonth": true, "home": true, "rank": 5}]'::jsonb WHERE "slug" = 'honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "honeymoon", "min": 5, "max": 15, "months": [4, 5, 6, 7, 8], "home": true, "rank": 6}]'::jsonb WHERE "slug" = 'summer-honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "wild", "min": 5, "max": 8, "months": [10, 11, 0, 1, 2, 3], "rank": 7}]'::jsonb WHERE "slug" = 'wildlife-whales';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "wild", "min": 9, "max": 14, "months": [10, 11, 0, 1, 2, 3], "home": true, "rank": 8}]'::jsonb WHERE "slug" = 'wildlife-birds';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "tea", "min": 4, "max": 9, "months": [11, 0, 1, 2, 3], "home": true, "rank": 9}]'::jsonb WHERE "slug" = 'hills-sea-breeze';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for": "tea", "min": 4, "max": 9, "months": [4, 5, 6, 7, 8, 9, 10], "home": true, "rank": 10}]'::jsonb WHERE "slug" = 'tea-hills-trains';
