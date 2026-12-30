-- Extensions (Dulan, 2026-12-30, EQ8 and EQ9): the same rows as seed/stops.json, seed/things-added.json, seed/popularity.json,
-- seed/slots.json and seed/kotiya2/tags.json (all samples). Only on a filled database (a new one gets them from the seed). Safe to run twice.
-- 1. Ahangama and Hiriketiya become trip-page stops (beaches on the south-west coast), for Coastal Living. They are places since 0061.
UPDATE "places" SET "stop_kind" = 'beach', "coast" = 'south-west', "extra_nights" = NULL WHERE "id" IN ('ahangama', 'hiriketiya');
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 21, 'Ahangama', 'ahangama' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'ahangama') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
INSERT INTO "stop_words" ("position", "word", "place_id") SELECT 22, 'Hiriketiya', 'hiriketiya' WHERE EXISTS (SELECT 1 FROM "places" WHERE "id" = 'hiriketiya') ON CONFLICT ("position") DO UPDATE SET "word" = EXCLUDED."word", "place_id" = EXCLUDED."place_id";
--> statement-breakpoint
-- 2. The wellness extension's daily treatment: a new thing to do at the guest's hotel (place kind 'stay': no map point, no nearest stop).
INSERT INTO "experiences" ("id","place_kind","name","place_label","region","time_text","from_price_usd","best_months","effort","good_with_kids","good_for_older","feelings","is_day_trip","details","ticket_is_sample","minutes","is_sample","position","popularity","slot","slot_alt","slot_fixed") SELECT 'ayurveda-at-hotel','stay','Ayurveda treatment at your hotel','At your hotel by the sea','south','1½ h',90,'All year','Easy',false,true,ARRAY['calm']::text[],false,'{"hl": ["A trained therapist gives an Ayurveda treatment with herbal oil at your hotel"], "inc": ["The treatment at your hotel"], "exc": ["Tips"], "age": "Adults", "tip": "Best time: afternoon.", "pk": "At your hotel", "sample": true}'::jsonb,true,90,true,105,5,'afternoon',NULL,false WHERE EXISTS (SELECT 1 FROM "stop_words") ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "experience_options" ("experience_id","position","name","detail","price_for_2_usd","extra_person_usd","on_trip","is_sample") SELECT 'ayurveda-at-hotel', 9, 'On your trip', 'At your hotel', 90, 45, true, true WHERE EXISTS (SELECT 1 FROM "experiences" WHERE "id" = 'ayurveda-at-hotel') AND NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = 'ayurveda-at-hotel' AND "position" = 9);
--> statement-breakpoint
INSERT INTO "thing_tags" ("thing_id","tag_id","strength") SELECT 'ayurveda-at-hotel', v.tag, v.s FROM (VALUES ('ayur', 2), ('tea', 1), ('easy', 1), ('noclimb', 1)) AS v(tag, s) WHERE EXISTS (SELECT 1 FROM "experiences" WHERE "id" = 'ayurveda-at-hotel') AND EXISTS (SELECT 1 FROM "tags" WHERE "id" = v.tag) ON CONFLICT DO NOTHING;
