ALTER TABLE "experience_options" ADD COLUMN "cost_for_2_usd" integer;--> statement-breakpoint
ALTER TABLE "experience_options" ADD COLUMN "cost_extra_person_usd" integer;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "km_from_stay" integer;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "km_checked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "cost_day_usd" double precision;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "cost_per_km_usd" double precision;--> statement-breakpoint
-- Cost + margin (decisions.md 2026-12-04): SAMPLE costs and margins, off (pricing.cost_model = 0). Same values as price-keys.ts. Rows that exist are kept.
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('pricing.cost_model', 0, 'Price from cost + margin (1 = on, 0 = off: use the fixed prices)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.guide.per_day', 30, 'Driver-guide pay, per day (trip nights + 1)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.guide.stay_per_night', 15, 'Driver-guide''s room and meals, per night (our cost)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.km.safety_percent', 10, 'Extra km to cover detours, % of the trip''s km', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.hotel.Simple.per_room_night', 60, 'Simple hotel, our cost per room per night', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.hotel.Boutique.per_room_night', 115, 'Boutique hotel, our cost per room per night', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.hotel.Luxury.per_room_night', 230, 'Luxury hotel, our cost per room per night', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.extra.honeymoon_surprise', 40, 'Honeymoon surprise, our cost', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('cost.extra.ayurveda_per_person_day', 45, 'Ayurveda add-on, our cost per person per day', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('margin.transport', 25, 'Margin on driver-guide and vehicle (%)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('margin.hotels', 10, 'Margin on hotels (%)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('margin.tickets', 0, 'Margin on tickets and site guides (%)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('margin.things', 15, 'Margin on things to do (%)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('margin.extras', 20, 'Margin on extras: honeymoon surprise, Ayurveda (%)', true) ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
UPDATE "vehicles" SET "cost_day_usd" = 35, "cost_per_km_usd" = 0.12 WHERE "id" = 'car' AND "cost_day_usd" IS NULL;--> statement-breakpoint
UPDATE "vehicles" SET "cost_day_usd" = 50, "cost_per_km_usd" = 0.16 WHERE "id" = 'van' AND "cost_day_usd" IS NULL;--> statement-breakpoint
UPDATE "vehicles" SET "cost_day_usd" = 70, "cost_per_km_usd" = 0.22 WHERE "id" = 'large' AND "cost_day_usd" IS NULL;--> statement-breakpoint
UPDATE "vehicles" SET "cost_day_usd" = 60, "cost_per_km_usd" = 0.18 WHERE "id" = 'x4' AND "cost_day_usd" IS NULL;
