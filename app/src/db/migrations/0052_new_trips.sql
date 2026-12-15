-- Three new trips from the drafts of 2026-12-13, live with sample hotels and prices (Dulan, 2026-12-13: not hidden).
-- Same data as seed/mockup-data.json and seed/trip-addons.json. On a new, empty database each statement is a no-op (the seed adds them). Safe to run twice.
INSERT INTO "trips" ("slug","name","plain_name","plain_line","old_name","nights","image","pick_this_if","lead","best_for","season_type","best_months_text","start_stops","who_for","themes","is_hidden","treatment_label","treatment_per_person_usd")
SELECT 'kings-temples-tea', 'Kings, Temples & Tea', '13-Day Old Cities, Ella Train & Beach Tour', 'Old cities, Kandy, the hill train and a slow south coast', 'Kings, Temples & Tea', 12, 'sigiriya-main', 'you want the old cities and the hills, with no 1-night stops', 'Twelve days and five hotels, none for just one night: the rock and the cave temple, the old royal cities, Kandy, the hill train to Ella, then three slow days by the sea.', 'history lovers with two weeks, at an easy pace', 'W', 'Dec–Apr', ARRAY['Sigiriya','Anuradhapura','Kandy','Ella train','Mirissa']::text[], ARRAY['couples','slow','solo']::text[], ARRAY['faith']::text[], false, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'kings-temples-tea') AND EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'W');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'kings-temples-tea', 'main', ARRAY['airport','sigiriya','anuradhapura','kandy','ella','mirissa']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'kings-temples-tea') AND NOT EXISTS (SELECT 1 FROM "trip_routes" WHERE "trip_slug" = 'kings-temples-tea');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'kings-temples-tea','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Sigiriya','Land, then drive to the rock country','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2–3','Sigiriya','Climb the palace on a rock and see the cave temple, then the old royal city by bike','Hard',ARRAY['sigiriya','dambulla','polonnaruwa']::text[],ARRAY['pidurangala','aukana','ayurveda','ritigala']::text[]),
  (2,'Day 4','Sigiriya to Anuradhapura','Drive to the first capital, then the sacred city','Easy',ARRAY['anuradhapura']::text[],ARRAY[]::text[]),
  (3,'Day 5','Anuradhapura','Climb the steps at Mihintale, then a slow afternoon','Moderate',ARRAY['mihintale']::text[],ARRAY[]::text[]),
  (4,'Day 6','Anuradhapura to Kandy','Drive to Kandy, temple drums in the evening','Easy',ARRAY['tooth']::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[]),
  (5,'Day 7','Kandy','A free day by the lake','Easy',ARRAY[]::text[],ARRAY['knuckles-trek','spice-garden-matale']::text[]),
  (6,'Day 8–9','Ella','Tea country on the way, then the train to Ella; a sunrise hike the next day','Easy',ARRAY['tea','train','adams']::text[],ARRAY['ella-rock','nine-arches','ravana-falls']::text[]),
  (7,'Day 10','Ella to Mirissa','Down to the south coast','Easy',ARRAY[]::text[],ARRAY['weligama-surf','coconut-tree-hill','secret-beach']::text[]),
  (8,'Day 11–12','Mirissa','Two slow beach days','Easy',ARRAY[]::text[],ARRAY['unawatuna-jungle-beach','stilt-fishermen','rekawa-turtle-watch','unawatuna-nights']::text[]),
  (9,'Day 13','Mirissa to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'kings-temples-tea') AND NOT EXISTS (SELECT 1 FROM "trip_days" WHERE "trip_slug" = 'kings-temples-tea');
--> statement-breakpoint
INSERT INTO "trips" ("slug","name","plain_name","plain_line","old_name","nights","image","pick_this_if","lead","best_for","season_type","best_months_text","start_stops","who_for","themes","is_hidden","treatment_label","treatment_per_person_usd")
SELECT 'slow-coast-healing', 'Slow Coast Healing', '8-Day Ayurveda, Yoga & Galle Fort Break', 'Ayurveda by the river, then yoga at Galle Fort', 'Slow Coast Healing', 7, 'philosophy_tea_train_v2', 'you want real Ayurveda treatments but have only one week', 'One slow week and two hotels: Ayurveda treatments by the river in Bentota, a boat through the mangroves, then Galle Fort and yoga by the sea.', 'a short Ayurveda week by the sea', 'Y', 'Dec–Apr', ARRAY['Doctor''s consultation','3 treatment days','Galle Fort','Yoga']::text[], ARRAY['slow','couples','solo']::text[], ARRAY['well']::text[], false, 'Ayurveda treatments, 3 days', 180
WHERE NOT EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-coast-healing') AND EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'Y');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'slow-coast-healing', 'main', ARRAY['airport','bentota','galle']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-coast-healing') AND NOT EXISTS (SELECT 1 FROM "trip_routes" WHERE "trip_slug" = 'slow-coast-healing');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'slow-coast-healing','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Bentota','Land, then a quiet river hotel','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2–4','Bentota','Ayurveda treatments by the river, and a boat through the mangroves','Easy',ARRAY['madu-river']::text[],ARRAY[]::text[]),
  (2,'Day 5','Bentota to Galle','Short drive to the fort, sunset on the walls','Easy',ARRAY['galle']::text[],ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[]),
  (3,'Day 6–7','Galle','Yoga at Thalpe, then a free day','Easy',ARRAY['thalpe-yoga']::text[],ARRAY['unawatuna-nights','weligama-surf','coconut-tree-hill','rekawa-turtle-watch']::text[]),
  (4,'Day 8','Galle to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'slow-coast-healing') AND NOT EXISTS (SELECT 1 FROM "trip_days" WHERE "trip_slug" = 'slow-coast-healing');
--> statement-breakpoint
INSERT INTO "trips" ("slug","name","plain_name","plain_line","old_name","nights","image","pick_this_if","lead","best_for","season_type","best_months_text","start_stops","who_for","themes","is_hidden","treatment_label","treatment_per_person_usd")
SELECT 'rapids-peaks-mist', 'Rapids, Peaks & Mist', '11-Day Sri Lanka Hiking & Waterfall Tour', 'Waterfalls, Horton Plains, Ella hikes and the south coast', 'Rapids, Peaks & Mist', 10, 'suv', 'you like early starts, hikes and a little adrenaline', 'Ten active days: jungle waterfalls at Kitulgala, World''s End at dawn, Ella Rock, then three slow days on the south coast.', 'friends and active travellers', 'W', 'Dec–Apr', ARRAY['Kitulgala','Horton Plains','Ella Rock','Mirissa']::text[], ARRAY['friends','solo','couples']::text[], ARRAY['green']::text[], false, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist') AND EXISTS (SELECT 1 FROM "season_types" WHERE "code" = 'W');
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'rapids-peaks-mist', 'main', ARRAY['airport','kandy','nuwara','ella','mirissa']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist') AND NOT EXISTS (SELECT 1 FROM "trip_routes" WHERE "trip_slug" = 'rapids-peaks-mist');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'rapids-peaks-mist','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Kandy','Land, then a drive up to Kandy','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2–3','Kandy','Slide down jungle waterfalls at Kitulgala (a day trip), then the Temple of the Tooth','Moderate',ARRAY['kitulgala-canyoning','tooth']::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele','spice-garden-matale']::text[]),
  (2,'Day 4','Kandy to Nuwara Eliya','Tea country, a tea factory on the way','Easy',ARRAY['tea']::text[],ARRAY['tea-plucking','gregory-lake']::text[]),
  (3,'Day 5','Nuwara Eliya','World''s End cliff at dawn, then a slow afternoon','Moderate',ARRAY['horton-plains']::text[],ARRAY[]::text[]),
  (4,'Day 6','Nuwara Eliya to Ella','Short drive, then Little Adam''s Peak','Easy',ARRAY['adams']::text[],ARRAY['nine-arches','ravana-falls']::text[]),
  (5,'Day 7','Ella','Climb Ella Rock early','Hard',ARRAY['ella-rock']::text[],ARRAY[]::text[]),
  (6,'Day 8','Ella to Mirissa','Down to the south coast','Easy',ARRAY[]::text[],ARRAY['weligama-surf','coconut-tree-hill','secret-beach']::text[]),
  (7,'Day 9–10','Mirissa','Beach days to rest','Easy',ARRAY[]::text[],ARRAY['unawatuna-jungle-beach','stilt-fishermen','rekawa-turtle-watch','unawatuna-nights']::text[]),
  (8,'Day 11','Mirissa to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'rapids-peaks-mist') AND NOT EXISTS (SELECT 1 FROM "trip_days" WHERE "trip_slug" = 'rapids-peaks-mist');
--> statement-breakpoint
UPDATE "trip_groups" SET "trip_slugs" = ARRAY['the-classic','deep-dive','full-island','kings-temples-tea','grand-island','winter-sun']::text[] WHERE "name" = 'Dec–Apr round trips';
--> statement-breakpoint
UPDATE "trip_groups" SET "trip_slugs" = ARRAY['island-to-island','honeymoon','culture-calm','family-island','little-trackers','ayurveda-retreat','slow-coast-healing','surf-chill','wildlife-birds','wildlife-whales','slow-gentle','christmas','rapids-peaks-mist']::text[] WHERE "name" = 'By interest';
