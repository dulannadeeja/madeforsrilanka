-- Leopards & Whales and Wings & Wild stay in the south, with Sinharaja; Wings & Wild ends in Mirissa with whales (Dulan, 2026-12-13).
-- Generated from the seed; a fresh database has no trips yet, so the inserts only run on a filled one.
DELETE FROM "trip_days" WHERE "trip_slug" IN ('wildlife-whales','wildlife-birds');
--> statement-breakpoint
DELETE FROM "trip_routes" WHERE "trip_slug" IN ('wildlife-whales','wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'wildlife-birds'::text, 'main'::text, NULL, ARRAY['airport','sinharaja','udawalawe','yala','mirissa']::text[], NULL WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'wildlife-whales'::text, 'main'::text, NULL, ARRAY['airport','sinharaja','udawalawe','yala','mirissa']::text[], NULL WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 0, 'Day 1'::text, 'Airport to Sinharaja'::text, 'Land, then a quiet night by the rainforest'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 1, 'Day 2–3'::text, 'Sinharaja'::text, 'Sinharaja rainforest: a long walk for its birds, with a local guide'::text, 'Moderate'::effort, ARRAY['sinharaja']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 2, 'Day 4'::text, 'Sinharaja to Udawalawe'::text, 'Elephants and birds of prey in Udawalawe'::text, 'Easy'::effort, ARRAY['udawalawe']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 3, 'Day 5–6'::text, 'Yala'::text, 'Two jeep drives: morning and afternoon'::text, 'Moderate'::effort, ARRAY['yala']::text[], ARRAY['kataragama']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 4, 'Day 7'::text, 'Yala'::text, 'Bundala wetlands: flamingos and waders'::text, 'Easy'::effort, ARRAY['bundala']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-birds'::text, 'main'::text, 5, 'Day 8–10'::text, 'Mirissa'::text, 'Blue whales at dawn, then slow days by the sea'::text, 'Easy'::effort, ARRAY['whales']::text[], ARRAY['snorkel','weligama-surf','hiriketiya','coconut-tree-hill']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-birds');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-whales'::text, 'main'::text, 0, 'Day 1'::text, 'Airport to Sinharaja'::text, 'Land, then a quiet night by the rainforest'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-whales'::text, 'main'::text, 1, 'Day 2'::text, 'Sinharaja to Udawalawe'::text, 'A morning walk in the rainforest, then on to elephant country'::text, 'Moderate'::effort, ARRAY['sinharaja']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-whales'::text, 'main'::text, 2, 'Day 3'::text, 'Udawalawe to Yala'::text, 'Elephants up close at dawn, then on to Yala'::text, 'Easy'::effort, ARRAY['udawalawe']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-whales'::text, 'main'::text, 3, 'Day 4'::text, 'Yala'::text, 'Leopards: a jeep drive at dawn'::text, 'Moderate'::effort, ARRAY['yala']::text[], ARRAY['kataragama','bundala']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'wildlife-whales'::text, 'main'::text, 4, 'Day 5'::text, 'Yala to Mirissa'::text, 'Down to the sea. Whales at dawn on your last morning (book an evening flight)'::text, 'Easy'::effort, ARRAY['whales']::text[], ARRAY['snorkel']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'wildlife-whales');
--> statement-breakpoint
UPDATE "trips" SET "plain_line" = 'Nov–Apr · birds, Yala twice, whales'::text, "lead" = 'Rainforest birds in Sinharaja, elephants at Udawalawe, two Yala safaris, flamingos at Bundala and blue whales off Mirissa. All in the south, with early starts and time for photos.'::text, "start_stops" = ARRAY['Sinharaja rainforest','Udawalawe','Yala x2','Bundala wetlands','Mirissa whales']::text[] WHERE "slug" = 'wildlife-birds';
--> statement-breakpoint
UPDATE "trips" SET "plain_line" = 'Dec–Apr · rainforest, Yala, whales'::text, "lead" = 'Rainforest in Sinharaja, elephants at Udawalawe, leopards in Yala and blue whales off Mirissa, in five days, all in the south.'::text, "start_stops" = ARRAY['Sinharaja','Udawalawe','Yala','Mirissa whales']::text[] WHERE "slug" = 'wildlife-whales';
