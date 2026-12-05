ALTER TABLE "experience_options" ADD COLUMN "on_trip" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
-- Researched things as add-ons on trip days, with an 'On your trip' price (Dulan, 2026-12-05; seed/trip-addons.json, seed/things-new.json). Safe to run twice.
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'adams-peak', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'adams-peak' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'anuradhapura', 9, 'On your trip', 'With your driver-guide', 60, 30, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'anuradhapura' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'aukana', 9, 'On your trip', 'With your driver-guide', 10, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'aukana' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'ayurveda', 9, 'On your trip', 'Local operator', 90, 45, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'ayurveda' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'batticaloa-lagoon', 9, 'On your trip', 'Local operator', 40, 20, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'batticaloa-lagoon' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'bundala', 9, 'On your trip', 'Local operator', 55, 30, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'bundala' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'coconut-tree-hill', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'coconut-tree-hill' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'elephant-rock-muhudu', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'elephant-rock-muhudu' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'elephant-transit-home', 9, 'On your trip', 'With your driver-guide', 10, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'elephant-transit-home' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'ella-rock', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'ella-rock' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'esala-perahera', 9, 'On your trip', 'With your driver-guide', 170, 85, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'esala-perahera' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'gal-oya-boat-safari', 9, 'On your trip', 'Local operator', 115, 60, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'gal-oya-boat-safari' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'gregory-lake', 9, 'On your trip', 'With your driver-guide', 5, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'gregory-lake' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'hiriketiya', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'hiriketiya' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'horton-plains', 9, 'On your trip', 'With your driver-guide', 50, 25, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'horton-plains' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'kandy-dance-show', 9, 'On your trip', 'With your driver-guide', 15, 10, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'kandy-dance-show' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'kanniya-hot-springs', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'kanniya-hot-springs' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'kataragama', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'kataragama' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'kaudulla', 9, 'On your trip', 'Local operator', 90, 45, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'kaudulla' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'knuckles-trek', 9, 'On your trip', 'Local operator', 300, 150, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'knuckles-trek' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'koggala-kayak', 9, 'On your trip', 'Local operator', 60, 30, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'koggala-kayak' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'koneswaram-temple', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'koneswaram-temple' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'kumana-safari', 9, 'On your trip', 'Local operator', 125, 65, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'kumana-safari' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'lahugala-elephants', 9, 'On your trip', 'With your driver-guide', 100, 50, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'lahugala-elephants' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'mihintale', 9, 'On your trip', 'With your driver-guide', 10, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'mihintale' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'namal-uyana', 9, 'On your trip', 'With your driver-guide', 15, 10, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'namal-uyana' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'nilaveli-marble-beach', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'nilaveli-marble-beach' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'nine-arches', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'nine-arches' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'pasikudah-water-sports', 9, 'On your trip', 'Local operator', 60, 30, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'pasikudah-water-sports' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'peradeniya-gardens', 9, 'On your trip', 'With your driver-guide', 25, 15, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'peradeniya-gardens' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'pidurangala', 9, 'On your trip', 'With your driver-guide', 10, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'pidurangala' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'pigeon-island-snorkel', 9, 'On your trip', 'Local operator', 115, 60, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'pigeon-island-snorkel' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'pinnawala', 9, 'On your trip', 'With your driver-guide', 40, 20, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'pinnawala' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'ravana-falls', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'ravana-falls' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'rekawa-turtle-watch', 9, 'On your trip', 'Local operator', 20, 10, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'rekawa-turtle-watch' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'ritigala', 9, 'On your trip', 'With your driver-guide', 15, 10, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'ritigala' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'secret-beach', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'secret-beach' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'sinharaja', 9, 'On your trip', 'Local operator', 60, 30, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'sinharaja' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'spice-garden-matale', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'spice-garden-matale' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'stilt-fishermen', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'stilt-fishermen' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'tea-plucking', 9, 'On your trip', 'Local operator', 110, 55, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'tea-plucking' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'thalpe-yoga', 9, 'On your trip', 'Local operator', 200, 100, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'thalpe-yoga' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'trinco-whales', 9, 'On your trip', 'Local operator', 135, 70, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'trinco-whales' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'udawattakele', 9, 'On your trip', 'With your driver-guide', 5, 5, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'udawattakele' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'unawatuna-jungle-beach', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'unawatuna-jungle-beach' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'unawatuna-nights', 9, 'On your trip', 'With your driver-guide', 0, 0, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'unawatuna-nights' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'wasgamuwa', 9, 'On your trip', 'Local operator', 105, 55, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'wasgamuwa' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'weligama-surf', 9, 'On your trip', 'Local operator', 30, 15, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'weligama-surf' AND "on_trip");
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "on_trip", "is_sample") SELECT 'wilpattu-leopard-safari', 9, 'On your trip', 'With your driver-guide', 125, 65, true, true WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'wilpattu-leopard-safari' AND "on_trip");
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','knuckles-trek']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','rekawa-turtle-watch']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pasikudah-water-sports','wasgamuwa']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['aukana','ayurveda','ritigala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pasikudah-water-sports','wasgamuwa','batticaloa-lagoon']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['anuradhapura','wilpattu-leopard-safari','mihintale']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla','aukana']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ayurveda','ritigala','namal-uyana']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pasikudah-water-sports','wasgamuwa','batticaloa-lagoon']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','knuckles-trek']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 9;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 10;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 11;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['aukana','ayurveda']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pinnawala','esala-perahera','knuckles-trek']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla','aukana']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'kandy-stopover' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','knuckles-trek']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['aukana','ayurveda','ritigala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','esala-perahera']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['horton-plains','tea-plucking','gregory-lake']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['aukana','ayurveda']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','esala-perahera']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['horton-plains','tea-plucking','gregory-lake']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kumana-safari','gal-oya-boat-safari','elephant-rock-muhudu','lahugala-elephants']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla','aukana','ayurveda']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['pidurangala','kaudulla']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['kataragama','bundala']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['elephant-transit-home']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['peradeniya-gardens','kandy-dance-show','pinnawala','knuckles-trek','udawattakele','spice-garden-matale']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['adams-peak','horton-plains','tea-plucking']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['ella-rock','nine-arches','ravana-falls']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['sinharaja']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','rekawa-turtle-watch']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = "add_ons" || ARRAY(SELECT x FROM unnest(ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak','unawatuna-nights','thalpe-yoga']::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = 'winter-sun' AND "variant" = 'main' AND "position" = 6;
