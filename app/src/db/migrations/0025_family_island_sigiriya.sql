-- Family Island drops Minneriya (Jul–Oct only); Day 2 is Sigiriya Rock, included (Dulan, 2026-12-06).
UPDATE "trip_days" SET "place_text" = 'Sigiriya', "title" = 'Climb the palace on a rock', "effort" = 'Hard', "included" = ARRAY['sigiriya']::text[], "add_ons" = array_remove("add_ons", 'sigiriya')
WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 1 AND "place_text" = 'Minneriya';
--> statement-breakpoint
UPDATE "trips" SET "start_stops" = ARRAY['Sigiriya','Kandy','Train','Yala','Beach and turtles','Our village']::text[],
  "lead" = 'The whole family favourite list, with rest days: the palace on a rock, the train, a jeep safari, turtles and lunch in our village.'
WHERE "slug" = 'family-island';
