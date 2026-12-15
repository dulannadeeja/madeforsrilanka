-- The thing each trip is named for is included in its price (Dulan, 2026-12-12): same data as seed/mockup-data.json, seed/trip-addons.json,
-- seed/ticket-prices.json and seed/things-added.json. Its ticket cost = its sample 'On your trip' price (adult = child 6-11 = extra person; per group =
-- price for 2 - 2 x extra person). It leaves that day's add-ons, so it is not offered twice. Not locked. Safe to run twice; needs migration 0037 first.
UPDATE "experiences" SET "ticket_adult_usd" = 30, "ticket_child_usd" = 30, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 15, "ticket_child_usd" = 15, "ticket_group_usd" = 55, "ticket_locked" = false WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 85, "ticket_child_usd" = 85, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 15, "ticket_child_usd" = 15, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 35, "ticket_child_usd" = 35, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 30, "ticket_child_usd" = 30, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 0, "ticket_child_usd" = 0, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'ravana-falls';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 0, "ticket_child_usd" = 0, "ticket_group_usd" = 0, "ticket_locked" = false WHERE "id" = 'seetha-amman';
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id","position","name","detail","price_for_2_usd","extra_person_usd","on_trip","is_sample") SELECT 'arugam-bay-surf', 9, 'On your trip', 'Local operator', 70, 35, true, true WHERE EXISTS (SELECT 1 FROM "experiences" WHERE "id" = 'arugam-bay-surf') AND NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'arugam-bay-surf' AND "on_trip");
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['sinharaja']::text[], "title" = 'Sinharaja rainforest: a long day trip for its birds, with a local guide', "add_ons" = array_remove("add_ons", 'sinharaja') WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['bundala']::text[], "title" = 'Bundala wetlands: flamingos and waders' WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = array_remove("add_ons", 'bundala') WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['esala-perahera']::text[], "title" = 'Perahera night: the great parade', "add_ons" = array_remove("add_ons", 'esala-perahera') WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['weligama-surf']::text[], "title" = 'A surf lesson in Weligama bay, then beach days', "add_ons" = array_remove("add_ons", 'weligama-surf') WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['arugam-bay-surf']::text[], "title" = 'Surf every day in Arugam Bay' WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['seetha-amman']::text[], "title" = 'Seetha Amman Temple and Hakgala garden' WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['train','ravana-falls']::text[], "title" = 'Train to Ella, then Ravana Falls and the cave' WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "included" = ARRAY['anuradhapura']::text[], "title" = 'Old capital by bike', "add_ons" = array_remove("add_ons", 'anuradhapura') WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 1;
