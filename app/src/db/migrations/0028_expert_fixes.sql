-- Local-expert fixes and the Ella train from Nanu Oya (decisions.md 2026-12-06).
--> statement-breakpoint
UPDATE "experiences" SET "best_months" = 'May–Sep', "months" = ARRAY[4,5,6,7,8]::smallint[], "off_note" = 'Whales are off Trincomalee from about May to September.' WHERE "id" = 'trinco-whales';
--> statement-breakpoint
UPDATE "experiences" SET "best_months" = 'Jul–Aug' WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "effort" = 'Hard' WHERE "id" = 'ella-rock';
--> statement-breakpoint
UPDATE "experiences" SET "best_months" = 'Feb–Jun best · often closed about 4–6 weeks in Sep–Oct' WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "place_label" = 'Nanu Oya to Ella', "details" = COALESCE("details", '{}'::jsonb) || jsonb_build_object('hl', '["Doors open over tea hills","Nine Arches Bridge","Since the 2025 cyclone, the train starts at Nanu Oya. We drive you there."]'::jsonb, 'st', '[["Morning","Drive from Kandy to Nanu Oya (about 3 h)"],["Midday","Train from Nanu Oya through the tea hills"],["Afternoon","Arrive in Ella"],["Afternoon","Your driver-guide meets you"]]'::jsonb, 'pk', 'Your hotel in Kandy') WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "trip_days" SET "title" = 'Down to the sea. Whales at dawn on your last morning (book an evening flight)' WHERE "trip_slug" = 'wildlife-whales' AND "title" = 'Blue whales at dawn';
--> statement-breakpoint
UPDATE "trip_days" SET "title" = 'Evening drums at the Temple of the Tooth' WHERE "trip_slug" = 'the-classic' AND "title" = 'Hear the drums wake the temple';
--> statement-breakpoint
UPDATE "trip_days" SET "note" = 'Drive to Nanu Oya, then the train to Ella' WHERE "note" = 'Train 8:47 am. If it''s off, we drive you';
--> statement-breakpoint
UPDATE "places" SET "name" = 'The Ella train', "what" = 'A slow train through tea hills, tunnels and waterfalls to Ella. Since the 2025 cyclone it starts at Nanu Oya, near Nuwara Eliya.', "more" = 'The ride from Nanu Oya takes about 3 hours. Your driver-guide drives you to the station, takes your bags by road and meets you in Ella.', "how_long" = 'About 3 hours' WHERE "id" = 'ella-train';
