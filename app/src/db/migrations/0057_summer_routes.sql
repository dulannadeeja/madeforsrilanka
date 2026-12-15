-- Summer routes and seasons (Dulan, 2026-12-15; research/kotiya-testing/summer-routes-draft-2026-12-15.md).
-- 6 trips get route "s" (May–Sep, east coast); their main route runs Oct–Apr. First Love, Heart of the Island, Misty Hills & Sea Breeze and
-- Kings, Temples & Tea open May–Nov as OK months (season G). Generated from the seed; a fresh database has no trips yet, so it only runs on a filled one
INSERT INTO "season_types" ("code","great_months","ok_months","ok_note","bad_note") SELECT 'G', ARRAY[11,0,1,2,3]::smallint[], ARRAY[4,5,6,7,8,9,10]::smallint[], 'Some rain is possible this month, and the south-west sea can be rough from May to October'::text, NULL WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT ("code") DO UPDATE SET "great_months" = EXCLUDED."great_months", "ok_months" = EXCLUDED."ok_months", "ok_note" = EXCLUDED."ok_note", "bad_note" = EXCLUDED."bad_note";
--> statement-breakpoint
INSERT INTO "season_types" ("code","great_months","ok_months","ok_note","bad_note") SELECT 'Q', ARRAY[11,0,1,2,3,6,7]::smallint[], ARRAY[4,5,8]::smallint[], 'Some rain is possible this month, and the river at Kitulgala can be high from May to September'::text, 'Heavy rain in the hills in October and November. Try a Dec–Apr or Jun–Sep trip'::text WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT ("code") DO UPDATE SET "great_months" = EXCLUDED."great_months", "ok_months" = EXCLUDED."ok_months", "ok_note" = EXCLUDED."ok_note", "bad_note" = EXCLUDED."bad_note";
--> statement-breakpoint
INSERT INTO "season_types" ("code","great_months","ok_months","ok_note","bad_note") SELECT 'T', ARRAY[11,0,1,2,3,5,6,7,8]::smallint[], ARRAY[4,9,10]::smallint[], 'Some rain is possible this month'::text, NULL WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT ("code") DO UPDATE SET "great_months" = EXCLUDED."great_months", "ok_months" = EXCLUDED."ok_months", "ok_note" = EXCLUDED."ok_note", "bad_note" = EXCLUDED."bad_note";
--> statement-breakpoint
DELETE FROM "trip_days" WHERE "trip_slug" IN ('full-island','slow-gentle','rapids-peaks-mist','family-island','grand-island','culture-calm') AND "variant" = 's';
--> statement-breakpoint
DELETE FROM "trip_routes" WHERE "trip_slug" IN ('full-island','slow-gentle','rapids-peaks-mist','family-island','grand-island','culture-calm') AND "variant" = 's';
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main';
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'full-island', 's', 'May–Sep route · east coast'::text, ARRAY['airport','sigiriya','polonnaruwa','trinco','kandy','ella','yala']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'slow-gentle', 's', 'May–Sep route · east coast'::text, ARRAY['airport','sigiriya','trinco','kandy','ella','nuwara']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'rapids-peaks-mist', 's', 'May–Sep route · east coast'::text, ARRAY['airport','kandy','nuwara','ella','arugam','kandy']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'family-island', 's', 'May–Sep route · east coast'::text, ARRAY['airport','sigiriya','trinco','kandy','ella','yala']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'grand-island', 's', 'May–Sep route · east coast'::text, ARRAY['airport','sigiriya','anuradhapura','trinco','kandy','ella','arugam','yala']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","label","place_ids","months") SELECT 'culture-calm', 's', 'May–Sep route · east coast'::text, ARRAY['airport','sigiriya','trinco','kandy','nuwara']::text[], ARRAY[4,5,6,7,8]::smallint[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 0, 'Day 1'::text, 'Airport to Sigiriya'::text, 'Land, then drive to the rock country'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 1, 'Day 2'::text, 'Sigiriya'::text, 'Climb the palace on a rock'::text, 'Hard'::effort, ARRAY['sigiriya']::text[], ARRAY['pidurangala','dambulla']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 2, 'Day 3'::text, 'Polonnaruwa'::text, 'Old royal city by bike'::text, 'Moderate'::effort, ARRAY['polonnaruwa']::text[], ARRAY['minneriya']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 3, 'Day 4–8'::text, 'Trincomalee'::text, 'Five beach days on the calm east coast'::text, 'Easy'::effort, ARRAY['nilaveli-marble-beach']::text[], ARRAY['pigeon-island-snorkel','trinco-whales','koneswaram-temple']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 4, 'Day 9–10'::text, 'Kandy'::text, 'Over the hills to Kandy, temple drums by the lake, then a free day'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 5, 'Day 11–12'::text, 'Ella'::text, 'Drive to Nanu Oya with a tea factory on the way, then the train to Ella, then easy hill walks'::text, 'Easy'::effort, ARRAY['tea','train']::text[], ARRAY['adams','nine-arches']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 6, 'Day 13–14'::text, 'Yala'::text, 'Leopards at gate opening'::text, 'Moderate'::effort, ARRAY['yala']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'full-island', 's', 7, 'Day 15'::text, 'Yala to the airport'::text, 'A long drive home (book an evening flight)'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'full-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 0, 'Day 1'::text, 'Airport to Sigiriya'::text, 'Land, then a slow drive to the rock country'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 1, 'Day 2'::text, 'Sigiriya'::text, 'The cave temple at Dambulla, then a slow afternoon'::text, 'Easy'::effort, ARRAY['dambulla']::text[], ARRAY['village']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 2, 'Day 3–6'::text, 'Trincomalee'::text, 'Four slow beach days on the calm east coast'::text, 'Easy'::effort, ARRAY['nilaveli-marble-beach']::text[], ARRAY['koneswaram-temple','pigeon-island-snorkel']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 3, 'Day 7–8'::text, 'Kandy'::text, 'Over the hills to Kandy, then temple drums by the lake and an easy day'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 4, 'Day 9–10'::text, 'Ella'::text, 'Drive to Nanu Oya with a tea factory on the way, then the train to Ella, then a rest day'::text, 'Easy'::effort, ARRAY['tea','train']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 5, 'Day 11–12'::text, 'Nuwara Eliya'::text, 'A short drive up to the cool tea hills, then a slow day'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'slow-gentle', 's', 6, 'Day 13'::text, 'Nuwara Eliya to the airport'::text, 'Slow morning, then the drive home (book an afternoon or evening flight)'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-gentle');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 0, 'Day 1'::text, 'Airport to Kandy'::text, 'Land, then a drive up to Kandy'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 1, 'Day 2'::text, 'Kandy'::text, 'Slide down jungle waterfalls at Kitulgala (a day trip)'::text, 'Moderate'::effort, ARRAY['kitulgala-canyoning']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 2, 'Day 3'::text, 'Kandy to Nuwara Eliya'::text, 'Tea country, a tea factory on the way'::text, 'Easy'::effort, ARRAY['tea']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 3, 'Day 4'::text, 'Nuwara Eliya'::text, 'World''s End cliff at dawn, then a slow afternoon'::text, 'Moderate'::effort, ARRAY['horton-plains']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 4, 'Day 5'::text, 'Nuwara Eliya to Ella'::text, 'Short drive, then Little Adam''s Peak'::text, 'Easy'::effort, ARRAY['adams']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 5, 'Day 6'::text, 'Ella'::text, 'Climb Ella Rock early'::text, 'Hard'::effort, ARRAY['ella-rock']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 6, 'Day 7'::text, 'Ella to Arugam Bay'::text, 'Down to the east coast, a surf lesson in the afternoon'::text, 'Moderate'::effort, ARRAY['arugam-bay-surf']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 7, 'Day 8–9'::text, 'Arugam Bay'::text, 'Surf mornings, slow afternoons'::text, 'Easy'::effort, '{}'::text[], ARRAY['elephant-rock-muhudu']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 8, 'Day 10'::text, 'Arugam Bay to Kandy'::text, 'Back over the hills, then evening drums at the Temple of the Tooth'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'rapids-peaks-mist', 's', 9, 'Day 11'::text, 'Kandy to the airport'::text, 'Slow morning, then fly'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 0, 'Day 1'::text, 'Airport to Sigiriya'::text, 'Land, then a pool and a nap'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 1, 'Day 2'::text, 'Sigiriya'::text, 'Climb the palace on a rock'::text, 'Hard'::effort, ARRAY['sigiriya']::text[], ARRAY['dambulla']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 2, 'Day 3–6'::text, 'Trincomalee'::text, 'Four calm beach days for little ones'::text, 'Easy'::effort, ARRAY['nilaveli-marble-beach']::text[], ARRAY['pigeon-island-snorkel']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 3, 'Day 7–8'::text, 'Kandy'::text, 'Over the hills to Kandy, temple drums by the lake, then an easy day'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 4, 'Day 9–10'::text, 'Ella'::text, 'Drive to Nanu Oya with a tea factory on the way, then the famous train; short walks'::text, 'Easy'::effort, ARRAY['tea','train']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 5, 'Day 11–12'::text, 'Yala'::text, 'Leopard jeep safari'::text, 'Moderate'::effort, ARRAY['yala']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'family-island', 's', 6, 'Day 13'::text, 'Yala to the airport'::text, 'A long drive home (book an evening flight)'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'family-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 0, 'Day 1'::text, 'Airport to Sigiriya'::text, 'Land, then drive to the rock country'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 1, 'Day 2'::text, 'Sigiriya'::text, 'Climb the palace on a rock at dawn, then the cave temple at Dambulla'::text, 'Hard'::effort, ARRAY['sigiriya','dambulla']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 2, 'Day 3'::text, 'Sigiriya'::text, 'Day trip to the old royal city of Polonnaruwa by bike'::text, 'Moderate'::effort, ARRAY['polonnaruwa']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 3, 'Day 4–5'::text, 'Anuradhapura'::text, 'North to the old capital, then a day by bike'::text, 'Moderate'::effort, ARRAY['anuradhapura']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 4, 'Day 6–10'::text, 'Trincomalee'::text, 'Five beach days on the calm east coast'::text, 'Easy'::effort, ARRAY['nilaveli-marble-beach','koneswaram-temple']::text[], ARRAY['pigeon-island-snorkel','trinco-whales']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 5, 'Day 11–12'::text, 'Kandy'::text, 'Over the hills to Kandy, temple drums and a slow day'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 6, 'Day 13–15'::text, 'Ella'::text, 'Drive to Nanu Oya with a tea factory on the way, then the train to Ella, then easy hill walks'::text, 'Easy'::effort, ARRAY['tea','train']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 7, 'Day 16–19'::text, 'Arugam Bay'::text, 'Four slow days by the surf bay'::text, 'Easy'::effort, ARRAY['elephant-rock-muhudu']::text[], ARRAY['arugam-bay-surf']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 8, 'Day 20–21'::text, 'Yala'::text, 'Leopards at gate opening'::text, 'Moderate'::effort, ARRAY['yala']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'grand-island', 's', 9, 'Day 22'::text, 'Yala to the airport'::text, 'A long drive home (book an evening flight)'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'grand-island');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 0, 'Day 1'::text, 'Airport to Sigiriya'::text, 'Land, then a quiet first night'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 1, 'Day 2'::text, 'Sigiriya'::text, 'Cave temple at Dambulla, then a slow afternoon'::text, 'Easy'::effort, ARRAY['dambulla']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 2, 'Day 3–5'::text, 'Trincomalee'::text, 'Three Ayurveda days by the calm east-coast sea'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 3, 'Day 6–8'::text, 'Trincomalee'::text, 'Three calm beach days'::text, 'Easy'::effort, ARRAY['nilaveli-marble-beach']::text[], ARRAY['koneswaram-temple']::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 4, 'Day 9–10'::text, 'Kandy'::text, 'Over the hills to Kandy, the Temple of the Tooth and the lake'::text, 'Easy'::effort, ARRAY['tooth']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 5, 'Day 11–12'::text, 'Nuwara Eliya'::text, 'Up to the tea hills with a tea factory on the way, then a slow day in the cool air'::text, 'Easy'::effort, ARRAY['tea']::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons","note","is_sample") SELECT 'culture-calm', 's', 6, 'Day 13'::text, 'Nuwara Eliya to the airport'::text, 'Slow morning, then the drive home (book an afternoon or evening flight)'::text, 'Easy'::effort, '{}'::text[], '{}'::text[], NULL, true WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-calm');
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main';
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main';
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main';
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'rapids-peaks-mist' AND "variant" = 'main';
--> statement-breakpoint
UPDATE "trip_routes" SET "label" = 'Oct–Apr route · south coast'::text, "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Temples, the tea hills, three Ayurveda days by the sea (Tangalle Oct–Apr, Trincomalee May–Sep) and a calm beach, without rushing.'::text, "season_type" = 'T'::text, "best_months_text" = 'Dec–Apr, Jun–Sep'::text WHERE "slug" = 'culture-calm';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'All of First Love, plus the old royal city, tea hills and Galle Fort, with slow days and only 5 hotels.'::text, "season_type" = 'G'::text, "best_months_text" = 'Dec–Apr'::text WHERE "slug" = 'deep-dive';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'The whole family favourite list, with rest days: the palace on a rock, the train, a jeep safari and the beach (baby sea turtles Oct–Apr).'::text, "season_type" = 'T'::text, "best_months_text" = 'Dec–Apr, Jun–Sep'::text WHERE "slug" = 'family-island';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'The classic two-week round trip: old cities, tea hills, the train, a leopard safari, then five beach days: the south coast Oct–Apr, the east coast May–Sep.'::text, "season_type" = 'T'::text, "best_months_text" = 'Dec–Apr, Jun–Sep'::text WHERE "slug" = 'full-island';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Three weeks, slowly: the old capitals, Kandy, the tea hills, a leopard safari, and slow beach days: the south coast Oct–Apr, the east coast May–Sep.'::text, "season_type" = 'T'::text, "best_months_text" = 'Dec–Apr, Jun–Sep'::text WHERE "slug" = 'grand-island';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Six slow days: temple drums in Kandy, a tea factory, the famous train to Ella (we drive you to Nanu Oya first), then two quiet nights at Galle Fort. Only 3 hotels.'::text, "season_type" = 'G'::text, "best_months_text" = 'Dec–Apr'::text WHERE "slug" = 'hills-sea-breeze';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Twelve days and five hotels, none for just one night: the rock and the cave temple, the old royal cities, Kandy, the hill train to Ella, then three slow days by the sea.'::text, "season_type" = 'G'::text, "best_months_text" = 'Dec–Apr'::text WHERE "slug" = 'kings-temples-tea';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Ten active days: jungle waterfalls at Kitulgala, World''s End at dawn, Ella Rock, then three slow days by the sea: the south coast Oct–Apr, Arugam Bay May–Sep.'::text, "season_type" = 'Q'::text, "best_months_text" = 'Dec–Apr, Jul–Aug'::text WHERE "slug" = 'rapids-peaks-mist';
--> statement-breakpoint
UPDATE "trips" SET "lead" = 'Temples, the tea hills, the train to Ella and slow beach days: Mirissa and Galle Oct–Apr, Trincomalee May–Sep. No hard days, short walks.'::text, "season_type" = 'T'::text, "best_months_text" = 'Dec–Apr, Jun–Sep'::text WHERE "slug" = 'slow-gentle';
--> statement-breakpoint
UPDATE "trips" SET "lead" = NULL, "season_type" = 'G'::text, "best_months_text" = 'Dec–Apr'::text WHERE "slug" = 'the-classic';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"ayur","max":20,"min":10,"home":true,"rank":1,"months":[9,10,11,0,1,2,3],"noMonth":true,"anyNights":true}]'::jsonb WHERE "slug" = 'ayurveda-retreat';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"honeymoon","max":6,"rank":5,"months":[9,10,11,0,1,2,3],"noMonth":true}]'::jsonb WHERE "slug" = 'beach-romance';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"ayur","max":9,"min":8,"rank":2,"months":[9,10,11,0,1,2,3],"noMonth":true,"anyNights":true},{"for":"ayur","max":13,"min":8,"rank":3,"months":[4,5,6,7,8],"home":true}]'::jsonb WHERE "slug" = 'culture-calm';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"tea","max":9,"min":4,"home":true,"rank":10,"months":[11,0,1,2,3]}]'::jsonb WHERE "slug" = 'hills-sea-breeze';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"honeymoon","max":14,"min":7,"home":true,"rank":6,"months":[9,10,11,0,1,2,3],"noMonth":true}]'::jsonb WHERE "slug" = 'honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"ayur","max":7,"rank":4,"noMonth":true,"anyNights":true}]'::jsonb WHERE "slug" = 'slow-coast-healing';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"honeymoon","max":15,"min":5,"home":true,"rank":7,"months":[4,5,6,7,8]}]'::jsonb WHERE "slug" = 'summer-honeymoon';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"tea","max":9,"min":4,"home":true,"rank":11,"months":[4,5,6,7,8,9,10]}]'::jsonb WHERE "slug" = 'tea-hills-trains';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"wild","max":14,"min":9,"home":true,"rank":8,"months":[10,11,0,1,2,3]}]'::jsonb WHERE "slug" = 'wildlife-birds';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"wild","max":8,"min":5,"home":true,"rank":9,"months":[10,11,0,1,2,3]}]'::jsonb WHERE "slug" = 'wildlife-whales';
--> statement-breakpoint
UPDATE "trips" SET "good_for" = '[{"for":"ayur","min":21,"rank":0,"noMonth":true,"anyNights":true}]'::jsonb WHERE "slug" = 'winter-sun';
--> statement-breakpoint
UPDATE "trips" SET "plain_line" = 'families, easy days'::text WHERE "slug" = 'family-island';
--> statement-breakpoint
UPDATE "trips" SET "plain_line" = 'Waterfalls, Horton Plains, Ella hikes and the sea'::text WHERE "slug" = 'rapids-peaks-mist';
