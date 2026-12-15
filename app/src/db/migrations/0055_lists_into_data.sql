-- Trip flags, the chip a trip or thing answers, and things to offer when one is closed: lists that lived in the code, now data (Dulan, 2026-12-15).
ALTER TABLE "experiences" ADD COLUMN "chip" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "chip_rank" smallint;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "open_instead" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "flags" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "chip" text;
--> statement-breakpoint
-- Fill the live trips and things from seed/trip-flags.json and seed/thing-chips.json (Dulan, 2026-12-15: lists into data). The live database is not re-seeded.
UPDATE "trips" SET "flags" = ARRAY['honeymoon-only', 'honeymoon-trip', 'classic-loop']::text[], "chip" = NULL WHERE "slug" = 'honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['honeymoon-only', 'honeymoon-trip']::text[], "chip" = NULL WHERE "slug" = 'summer-honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['honeymoon-trip']::text[], "chip" = NULL WHERE "slug" = 'beach-romance';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['family-named']::text[], "chip" = NULL WHERE "slug" = 'family-adventure';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['family-named', 'classic-loop']::text[], "chip" = NULL WHERE "slug" = 'family-island';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['family-named', 'start-summer']::text[], "chip" = NULL WHERE "slug" = 'summer-family';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['family-named']::text[], "chip" = NULL WHERE "slug" = 'little-trackers';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['classic-loop', 'start-main']::text[], "chip" = NULL WHERE "slug" = 'the-classic';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['classic-loop', 'start-main']::text[], "chip" = NULL WHERE "slug" = 'deep-dive';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['classic-loop', 'start-main']::text[], "chip" = NULL WHERE "slug" = 'full-island';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['start-main']::text[], "chip" = NULL WHERE "slug" = 'grand-island';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['start-main', 'treatment-optional', 'ayur-summer-long', 'ayurveda']::text[], "chip" = NULL WHERE "slug" = 'winter-sun';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['start-summer']::text[], "chip" = NULL WHERE "slug" = 'green-season-east';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['start-summer']::text[], "chip" = NULL WHERE "slug" = 'summer-island';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['fixed-nights', 'ayurveda']::text[], "chip" = NULL WHERE "slug" = 'ayurveda-retreat';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['fixed-nights', 'ayur-shortest', 'ayurveda']::text[], "chip" = NULL WHERE "slug" = 'slow-coast-healing';
--> statement-breakpoint
UPDATE "trips" SET "flags" = '{}'::text[], "chip" = 'surf' WHERE "slug" = 'surf-chill';
--> statement-breakpoint
UPDATE "trips" SET "flags" = '{}'::text[], "chip" = 'birds' WHERE "slug" = 'wildlife-birds';
--> statement-breakpoint
UPDATE "trips" SET "flags" = '{}'::text[], "chip" = 'train' WHERE "slug" = 'tea-hills-trains';
--> statement-breakpoint
UPDATE "trips" SET "flags" = '{}'::text[], "chip" = 'ramayana' WHERE "slug" = 'ramayana-trail';
--> statement-breakpoint
UPDATE "trips" SET "flags" = ARRAY['ayurveda']::text[], "chip" = NULL WHERE "slug" = 'culture-calm';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'surf', "chip_rank" = 0 WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'surf', "chip_rank" = 1 WHERE "id" = 'hiriketiya';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'surf', "chip_rank" = 2 WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'birds', "chip_rank" = 0 WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'birds', "chip_rank" = 1 WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'birds', "chip_rank" = 2 WHERE "id" = 'anawilundawa-birdwatching';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'train', "chip_rank" = 0 WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'train', "chip_rank" = 1 WHERE "id" = 'coast-train-colombo-galle';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'snorkel', "chip_rank" = 0 WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'snorkel', "chip_rank" = 1 WHERE "id" = 'pigeon-island-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'snorkel', "chip_rank" = 2 WHERE "id" = 'hikkaduwa-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'ramayana', "chip_rank" = 0 WHERE "id" = 'ravana-falls';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'diving', "chip_rank" = 0 WHERE "id" = 'south-diving';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'north', "chip_rank" = 0 WHERE "id" = 'jaffna-city-temples';
--> statement-breakpoint
UPDATE "experiences" SET "chip" = 'north', "chip_rank" = 1 WHERE "id" = 'jaffna-food';
--> statement-breakpoint
UPDATE "experiences" SET "open_instead" = ARRAY['udawalawe']::text[] WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "open_instead" = ARRAY['kaudulla', 'hurulu']::text[] WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "open_instead" = ARRAY['kitulgala-canyoning']::text[] WHERE "id" = 'rafting';