-- Little Trackers goes live (Dulan, 2026-12-11 and 2026-12-12): 10 nights for families, great in Oct–Nov, OK in Sep and Dec (new season type O).
-- Sigiriya 3 (Kaudulla elephants included), Kandy 2, then we drive to Nanu Oya for the hill train to Ella, Ella 2, Udawalawe 1, our village 2.
-- Kaudulla's ticket = its sample 'On your trip' price (95 for 2, 30 each more), like the named things in 0038 (builder's call, to confirm with Dulan).
-- Same data as seed/mockup-data.json, seed/plain-names.json and seed/ticket-prices.json. Inserts run only on a filled database (a new one gets all
-- of this from the seed). Safe to run twice.
INSERT INTO "season_types" ("code","great_months","ok_months","ok_note","bad_note") SELECT 'O',ARRAY[9,10]::smallint[],ARRAY[8,11]::smallint[],'Showers are likely this month. We keep indoor plans ready','This trip is planned for October and November. Try a Dec–Apr or Jun–Sep trip' WHERE NOT EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'O') AND EXISTS (SELECT 1 FROM "season_types");
--> statement-breakpoint
INSERT INTO "trips" ("slug","name","plain_name","plain_line","old_name","nights","image","pick_this_if","lead","best_for","season_type","best_months_text","start_stops","who_for","themes")
SELECT 'little-trackers','Little Trackers','11-Day Sri Lanka Family Tour: Oct–Nov','Oct–Nov · families, easy days','Little Trackers',10,'sigiriya-main','you travel with children in October or November and want elephants, with a plan for the afternoon showers','Elephants, a rock palace, the hill train to Ella and lunch in our village, for families in October and November.','families who travel in October or November and want elephants with a plan for showers','O','Oct–Nov',ARRAY['Sigiriya','Elephants','Kandy','The famous train','Ella','Udawalawe','Our village']::text[],ARRAY['families']::text[],ARRAY['wild']::text[]
WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains') AND NOT EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'little-trackers');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'little-trackers','main',ARRAY['airport','sigiriya','kandy','ella','udawalawe','elpitiya']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains') AND NOT EXISTS (SELECT 1 FROM "trip_routes" WHERE "trip_slug" = 'little-trackers');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'little-trackers','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Sigiriya','Land, then a pool and a nap','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2','Sigiriya','The palace rock early, before the heat and clouds','Hard',ARRAY['sigiriya']::text[],ARRAY['pidurangala','village','namal-uyana']::text[]),
  (2,'Day 3','Kaudulla','Elephants at the lake in the afternoon','Easy',ARRAY['kaudulla']::text[],ARRAY['dambulla','minneriya']::text[]),
  (3,'Day 4','Sigiriya to Kandy','Drive to the hill capital','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (4,'Day 5','Kandy','Temple drums, and indoor plans for showers','Easy',ARRAY['tooth']::text[],ARRAY['kandy-dance-show','peradeniya-gardens','udawattakele']::text[]),
  (5,'Day 6','Kandy to Ella','Drive to Nanu Oya, then the hill train to Ella','Easy',ARRAY['train']::text[],ARRAY[]::text[]),
  (6,'Day 7','Ella','Short walks, a cooking class and a bridge','Easy',ARRAY['nine-arches']::text[],ARRAY['ravana-falls','ella-cooking','ella-zipline']::text[]),
  (7,'Day 8','Ella to Udawalawe','Down to the dry plains','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (8,'Day 9','Udawalawe to Elpitiya','Elephant safari, then to our village','Easy',ARRAY['udawalawe']::text[],ARRAY['elephant-transit-home']::text[]),
  (9,'Day 10','Elpitiya','Lunch with a family in our village','Easy',ARRAY['cook']::text[],ARRAY['falls','tube','homestay']::text[]),
  (10,'Day 11','Elpitiya to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'tea-hills-trains') AND NOT EXISTS (SELECT 1 FROM "trip_days" WHERE "trip_slug" = 'little-trackers');
--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '11-Day Sri Lanka Family Tour: Oct–Nov' WHERE "slug" = 'little-trackers';
--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 30, "ticket_child_usd" = 30, "ticket_group_usd" = 35, "ticket_locked" = false WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "trip_groups" SET "trip_slugs" = ARRAY['island-to-island','honeymoon','culture-calm','family-island','little-trackers','ayurveda-retreat','surf-chill','wildlife-birds','wildlife-whales','slow-gentle','christmas']::text[] WHERE "name" = 'By interest';
