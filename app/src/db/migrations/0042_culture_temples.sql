-- Culture & Temples goes live (Dulan, 2026-12-11 and 2026-12-12): 5 nights, 2 hotels. Anuradhapura 2 nights with the sacred city included,
-- the Dambulla cave temple on the way, Kandy 3 nights, then the airport. All year. No longer hidden, no longer sent to Misty Hills.
-- Same data as seed/mockup-data.json and seed/plain-names.json. A new database gets all of this from the seed (here every statement is a no-op).
-- Safe to run twice.
UPDATE "trips" SET "name" = 'Culture & Temples', "plain_line" = 'Old capitals, cave temples and Kandy', "old_name" = 'Culture & Temples', "nights" = 5, "image" = 'kandy-main', "pick_this_if" = 'you love old temples and want a slow trip with only 2 hotels', "lead" = 'Five slow days and only 2 hotels: the sacred city of Anuradhapura, the Dambulla cave temple on the way, then three nights in Kandy.', "best_for" = 'history lovers and slow travellers', "season_type" = NULL, "best_months_text" = 'All year', "start_stops" = ARRAY['Anuradhapura','Dambulla','Kandy','Tea factory']::text[], "who_for" = ARRAY['slow','solo']::text[], "themes" = ARRAY['faith']::text[], "is_hidden" = false, "redirect_to" = NULL WHERE "slug" = 'culture-temples';
--> statement-breakpoint
DELETE FROM "trip_days" WHERE "trip_slug" = 'culture-temples';
--> statement-breakpoint
DELETE FROM "trip_routes" WHERE "trip_slug" = 'culture-temples';
--> statement-breakpoint
INSERT INTO "trip_routes" ("trip_slug","variant","place_ids") SELECT 'culture-temples','main',ARRAY['airport','anuradhapura','kandy']::text[] WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-temples');
--> statement-breakpoint
INSERT INTO "trip_days" ("trip_slug","variant","position","day_label","place_text","title","effort","included","add_ons")
SELECT 'culture-temples','main',v.p::smallint,v.l,v.pl,v.t,v.e::"effort",v.i,v.a FROM (VALUES
  (0,'Day 1','Airport to Anuradhapura','Land, then north to the old capital','Easy',ARRAY[]::text[],ARRAY[]::text[]),
  (1,'Day 2','Anuradhapura','The sacred city by bike or tuk-tuk: old domes and the Bodhi tree','Easy',ARRAY['anuradhapura']::text[],ARRAY['mihintale','aukana']::text[]),
  (2,'Day 3','Anuradhapura to Kandy','The Dambulla cave temple on the way','Easy',ARRAY['dambulla']::text[],ARRAY[]::text[]),
  (3,'Day 4–5','Kandy','Temple of the Tooth, a tea factory, then a slow day by the lake','Easy',ARRAY['tooth','tea']::text[],ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[]),
  (4,'Day 6','Kandy to the airport','Slow morning, then fly','Easy',ARRAY[]::text[],ARRAY[]::text[])
) AS v(p,l,pl,t,e,i,a) WHERE EXISTS (SELECT 1 FROM "trips" WHERE "slug" = 'culture-temples');
--> statement-breakpoint
UPDATE "trip_groups" SET "trip_slugs" = ARRAY['kandy-stopover','tea-hills-trains','hills-sea-breeze','culture-temples','beach-romance','kandy-perahera','ramayana-trail']::text[] WHERE "name" = 'Short and special';
--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '6-Day Sri Lanka Tour: Old Capitals & Kandy' WHERE "slug" = 'culture-temples';
