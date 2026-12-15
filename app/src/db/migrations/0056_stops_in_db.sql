CREATE TABLE "stop_words" (
	"position" smallint PRIMARY KEY NOT NULL,
	"word" text NOT NULL,
	"place_id" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "day_swap_to" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "day_swap_months" smallint[];--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "stop_kind" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "coast" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "extra_nights" smallint;--> statement-breakpoint
-- Fill the live stops, day words and day swaps from seed/stops.json (Dulan, 2026-12-15: stops in the database). The live database is not re-seeded.
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'airport';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'kandy';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'hill', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'nuwara';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'hill', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'ella';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'other', "coast" = NULL, "extra_nights" = NULL WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = 1 WHERE "id" = 'mirissa';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = 2 WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = 3 WHERE "id" = 'hikkaduwa';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = NULL WHERE "id" = 'bentota';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = NULL WHERE "id" = 'tangalle';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'east', "extra_nights" = 1 WHERE "id" = 'trinco';
--> statement-breakpoint
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'east', "extra_nights" = 2 WHERE "id" = 'arugam';
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 0, 'Negombo', 'airport' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'airport') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 1, 'Udawalawe', 'udawalawe' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'udawalawe') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 2, 'Hikkaduwa', 'hikkaduwa' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'hikkaduwa') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 3, 'Habarana', 'sigiriya' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'sigiriya') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 4, 'Minneriya', 'sigiriya' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'sigiriya') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 5, 'Dambulla', 'sigiriya' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'sigiriya') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 6, 'Sigiriya', 'sigiriya' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'sigiriya') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 7, 'Polonnaruwa', 'polonnaruwa' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'polonnaruwa') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 8, 'Anuradhapura', 'anuradhapura' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'anuradhapura') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 9, 'Trincomalee', 'trinco' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'trinco') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 10, 'Kitulgala', 'kandy' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'kandy') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 11, 'Kandy', 'kandy' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'kandy') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 12, 'Nuwara Eliya', 'nuwara' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'nuwara') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 13, 'Ella', 'ella' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'ella') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 14, 'Arugam', 'arugam' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'arugam') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 15, 'Yala', 'yala' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'yala') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 16, 'Mirissa', 'mirissa' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'mirissa') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 17, 'Galle', 'galle' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'galle') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 18, 'Bentota', 'bentota' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'bentota') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 19, 'Tangalle', 'tangalle' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'tangalle') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 20, 'Sinharaja', 'sinharaja' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'sinharaja') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
UPDATE "experiences" SET "day_swap_to" = 'udawalawe', "day_swap_months" = ARRAY[8, 9]::smallint[] WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "day_swap_to" = NULL, "day_swap_months" = ARRAY[8, 9]::smallint[] WHERE "id" = 'whales';
--> statement-breakpoint
-- On a filled database (the live one), every stop, day word and day swap must be there; else stop here, never plan with fewer stops.
-- A new, empty database skips this check: the seed fills these rows (code review, 2026-12-15).
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "places") AND (
    (SELECT count(*) FROM "places" WHERE "stop_kind" IS NOT NULL) <> 17
    OR (SELECT count(*) FROM "stop_words") <> 21
    OR (SELECT count(*) FROM "experiences" WHERE "day_swap_months" IS NOT NULL) <> 2) THEN
    RAISE EXCEPTION 'migration 0056: a stop, day word or day swap is missing (want 17 stops, 21 words, 2 swaps)';
  END IF;
END $$;
