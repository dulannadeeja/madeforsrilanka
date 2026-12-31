ALTER TABLE "trip_routes" ADD COLUMN "season_main" text;--> statement-breakpoint
ALTER TABLE "trip_routes" ADD CONSTRAINT "trip_routes_season_main_check" CHECK ("trip_routes"."season_main" ~ '^(stop|thing|event):[a-z0-9-]+$');--> statement-breakpoint
-- Each route's main stop, thing or event (Dulan, 2026-12-31, WP3 Q3; the same list as seed/season-main.json).
UPDATE "trip_routes" SET "season_main" = 'stop:arugam' WHERE "trip_slug" = 'big-kids-island' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'event:christmas' WHERE "trip_slug" = 'christmas' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:minneriya' WHERE "trip_slug" = 'giants-at-the-water' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:esala-perahera' WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:kaudulla' WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:whales' WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:weligama-surf' WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'thing:arugam-bay-surf' WHERE "trip_slug" = 'surf-chill' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'summer-island' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'summer-family' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'culture-calm' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'family-island' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'full-island' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'grand-island' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'slow-gentle' AND "variant" = 's';--> statement-breakpoint
UPDATE "trip_routes" SET "season_main" = 'stop:trinco' WHERE "trip_slug" = 'winter-sun' AND "variant" = 's';--> statement-breakpoint
-- December stop scores: halfway between December and January, not the east coast (Dulan, 2026-12-31, WP3 Q3).
UPDATE "location_months" SET "score" = 81 WHERE "place_id" = 'mirissa' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 79 WHERE "place_id" = 'galle' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 83 WHERE "place_id" = 'hikkaduwa' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 81 WHERE "place_id" = 'bentota' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 81 WHERE "place_id" = 'tangalle' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 88 WHERE "place_id" = 'ahangama' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 89 WHERE "place_id" = 'hiriketiya' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 79 WHERE "place_id" = 'nuwara' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 78 WHERE "place_id" = 'ella' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 80 WHERE "place_id" = 'haputale' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 53 WHERE "place_id" = 'anuradhapura' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 50 WHERE "place_id" = 'polonnaruwa' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 54 WHERE "place_id" = 'sigiriya' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 71 WHERE "place_id" = 'kandy' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 62 WHERE "place_id" = 'udawalawe' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 59 WHERE "place_id" = 'yala' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 56 WHERE "place_id" = 'sinharaja' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 70 WHERE "place_id" = 'kitulgala' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 76 WHERE "place_id" = 'kalpitiya' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 35 WHERE "place_id" = 'wilpattu' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "score" = 71 WHERE "place_id" = 'airport' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "note" = 'Still rainy, leeches and mud' WHERE "place_id" = 'sinharaja' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "note" = 'Some rain. The kite wind starts mid-month.' WHERE "place_id" = 'kalpitiya' AND "month" = 11;--> statement-breakpoint
UPDATE "location_months" SET "note" = 'Drier than November. Rafting runs all year.' WHERE "place_id" = 'kitulgala' AND "month" = 11;
