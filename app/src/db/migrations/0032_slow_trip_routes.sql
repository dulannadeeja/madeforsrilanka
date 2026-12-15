-- Slow trips (decisions.md 2026-12-11): Misty Hills & the Blue Train 2 hotels in 4 nights; Heart of the Island 11 nights, 5 hotels;
-- new trip Misty Hills & Sea Breeze (6 nights: Kandy, Ella, Galle). Same data as seed/mockup-data.json and seed/trip-addons.json.
-- Inserts run only on a filled database; a new database gets all of this from the seed.
UPDATE "trips" SET "nights" = 4, "start_stops" = ARRAY['Kandy','Tea factory','The famous train','Ella']::text[], "lead" = 'Four cool days in the hills and only 2 hotels: temple drums in Kandy, a tea factory, then we drive you to Nanu Oya for the famous train to Ella.' WHERE "slug" = 'tea-hills-trains';
--> statement-breakpoint
DELETE FROM "trip_days" WHERE "trip_slug" = 'tea-hills-trains';
--> statement-breakpoint
DELETE FROM "trip_routes" WHERE "trip_slug" = 'tea-hills-trains';
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'tea-hills-trains','main',ARRAY['airport','kandy','ella']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'tea-hills-trains','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Kandy','Temple drums by the lake','Easy',ARRAY['tooth']::text[],ARRAY[]::text[]),
  (1,'Day 2','Kandy','A slow day by the lake','Easy',ARRAY[]::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[]),
  (2,'Day 3–4','Ella','Drive to Nanu Oya, tea factory, then the train to Ella','Easy',ARRAY['tea','train']::text[],ARRAY['adams','nine-arches','ravana-falls']::text[]),
  (3,'Day 5','Ella to the airport','Slow breakfast, then the long drive to your flight','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
UPDATE "trips" SET "nights" = 11, "start_stops" = ARRAY['All of First Love','Polonnaruwa','hidden falls']::text[], "lead" = 'All of First Love, plus the old royal city, tea hills and hidden falls, with slow days and only 5 hotels.' WHERE "slug" = 'deep-dive';
--> statement-breakpoint
DELETE FROM "trip_days" WHERE "trip_slug" = 'deep-dive';
--> statement-breakpoint
DELETE FROM "trip_routes" WHERE "trip_slug" = 'deep-dive';
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'deep-dive','main',ARRAY['airport','sigiriya','kandy','ella','yala','elpitiya']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'deep-dive','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Sigiriya','Land, then drive to the rock country','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2','Sigiriya','Climb the palace on a rock, early before the heat','Hard',ARRAY['sigiriya']::text[],ARRAY['dambulla','pidurangala','kaudulla']::text[]),
  (2,'Day 3','Sigiriya','Day trip to the old royal city by bike','Moderate',ARRAY['polonnaruwa']::text[],ARRAY[]::text[]),
  (3,'Day 4–5','Kandy','Temple drums by the lake, then a free day','Easy',ARRAY['tooth']::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[]),
  (4,'Day 6–7','Ella','Drive to Nanu Oya, tea factory, then the train to Ella','Easy',ARRAY['tea','train']::text[],ARRAY['adams','nine-arches','ravana-falls']::text[]),
  (5,'Day 8','Yala','Afternoon safari on arrival','Moderate',ARRAY['yala']::text[],ARRAY[]::text[]),
  (6,'Day 9','Elpitiya','Down to our home by the river, then rest','Easy',ARRAY[]::text[],ARRAY['tube','cook']::text[]),
  (7,'Day 10','Elpitiya','Hidden falls by 4×4, no drive between hotels today','Moderate',ARRAY['falls']::text[],ARRAY[]::text[]),
  (8,'Day 11','Elpitiya','Sunset on the Galle Fort walls','Easy',ARRAY['galle']::text[],ARRAY[]::text[]),
  (9,'Day 12','Elpitiya to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
INSERT INTO "trips" ("slug","name","plain_name","plain_line","old_name","nights","image","pick_this_if","lead","best_for","season_type","best_months_text","start_stops","who_for","themes")
SELECT 'hills-sea-breeze','Misty Hills & Sea Breeze','7-Day Kandy, Ella Train & Galle Tour','Kandy, the Ella train and Galle Fort','Misty Hills & Sea Breeze',6,'hero_tea_estate','you want the cool tea hills and two quiet nights by the sea','Six slow days: temple drums in Kandy, a tea factory, the famous train to Ella (we drive you to Nanu Oya first), then two quiet nights at Galle Fort. Only 3 hotels.','a slow week of tea hills and the sea','W','Dec–Apr',ARRAY['Kandy','Tea factory','The famous train','Ella','Galle']::text[],ARRAY['couples','solo','slow']::text[],ARRAY[]::text[]
WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains') AND NOT EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'hills-sea-breeze');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'hills-sea-breeze','main',ARRAY['airport','kandy','ella','galle']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'hills-sea-breeze','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Kandy','Temple drums by the lake','Easy',ARRAY['tooth']::text[],ARRAY[]::text[]),
  (1,'Day 2','Kandy','A slow day by the lake','Easy',ARRAY[]::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[]),
  (2,'Day 3–4','Ella','Drive to Nanu Oya, tea factory, then the train to Ella','Easy',ARRAY['tea','train']::text[],ARRAY['adams','nine-arches','ravana-falls']::text[]),
  (3,'Day 5–6','Galle','Down to the south coast, then a slow day at the fort','Easy',ARRAY['galle']::text[],ARRAY['stilt-fishermen','thalpe-yoga','koggala-kayak']::text[]),
  (4,'Day 7','Galle to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains');
--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '12-Day Sri Lanka Tour: Old Cities & Hills' WHERE "slug" = 'deep-dive';
--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '7-Day Kandy, Ella Train & Galle Tour' WHERE "slug" = 'hills-sea-breeze';
--> statement-breakpoint
UPDATE "trip_groups" SET "trip_slugs" = ARRAY['kandy-stopover','tea-hills-trains','hills-sea-breeze','beach-romance','kandy-perahera','ramayana-trail']::text[] WHERE "name" = 'Short and special';
