-- Park day trips: price for 2 = jeep + 2 park tickets + service charge, with 18% VAT (Dulan, 2026-12-05; seed/things-new.json). Samples. Safe to run twice.
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 95, "details" = jsonb_set("details", '{inc}', ("details"->'inc') || '["Jeep and park service charge"]'::jsonb) WHERE "id" = 'kaudulla' AND NOT ("details"->'inc') ? 'Jeep and park service charge';
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 95 WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experience_options" SET "price_for_2_usd" = 95, "extra_person_usd" = 30 WHERE "experience_id" = 'kaudulla' AND "position" IN (0, 9);
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 85, "details" = jsonb_set("details", '{inc}', ("details"->'inc') || '["Jeep and park service charge"]'::jsonb) WHERE "id" = 'bundala' AND NOT ("details"->'inc') ? 'Jeep and park service charge';
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 85 WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experience_options" SET "price_for_2_usd" = 85, "extra_person_usd" = 15 WHERE "experience_id" = 'bundala' AND "position" IN (0, 9);
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 125, "details" = jsonb_set("details", '{inc}', ("details"->'inc') || '["Jeep and park service charge"]'::jsonb) WHERE "id" = 'wasgamuwa' AND NOT ("details"->'inc') ? 'Jeep and park service charge';
--> statement-breakpoint
UPDATE "experiences" SET "from_price_usd" = 125 WHERE "id" = 'wasgamuwa';
--> statement-breakpoint
UPDATE "experience_options" SET "price_for_2_usd" = 125, "extra_person_usd" = 60 WHERE "experience_id" = 'wasgamuwa' AND "position" IN (0, 9);
