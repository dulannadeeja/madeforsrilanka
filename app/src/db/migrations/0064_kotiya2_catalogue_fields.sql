-- Kotiya 2.0 catalogue layers (plan 2026-12-17 phase 3, task 1; debate 2026-12-18, builder, to confirm with Dulan).
-- Things to do get an offer, a fact status, a last-checked date, a parent, a booking flag and a pillar. New table leg_stops (empty: the crew fills it by hand).
-- Guarded: safe to run twice.
CREATE TABLE IF NOT EXISTS "leg_stops" (
	"a" text NOT NULL,
	"b" text NOT NULL,
	"thing_id" text NOT NULL,
	"band" text NOT NULL,
	"extra_minutes" integer NOT NULL,
	"source" text,
	"checked_on" date,
	CONSTRAINT "leg_stops_a_b_thing_id_pk" PRIMARY KEY("a","b","thing_id"),
	CONSTRAINT "leg_stops_band_check" CHECK ("leg_stops"."band" in ('quick', 'short', 'excursion'))
);
--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "offer" text DEFAULT 'paid' NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "fact_status" text DEFAULT 'checked' NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "last_checked" date;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "parent_id" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "needs_booking" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "pillar" text;--> statement-breakpoint
DO $$ BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'experiences_offer_check') THEN
		ALTER TABLE "experiences" ADD CONSTRAINT "experiences_offer_check" CHECK ("experiences"."offer" in ('paid', 'discovery', 'specialist', 'editorial', 'withheld'));
	END IF;
END $$;
--> statement-breakpoint
DO $$ BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'experiences_fact_status_check') THEN
		ALTER TABLE "experiences" ADD CONSTRAINT "experiences_fact_status_check" CHECK ("experiences"."fact_status" in ('checked', 'draft', 'withheld'));
	END IF;
END $$;
--> statement-breakpoint
DO $$ BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'experiences_pillar_check') THEN
		ALTER TABLE "experiences" ADD CONSTRAINT "experiences_pillar_check" CHECK ("experiences"."pillar" is null or "experiences"."pillar" in ('scenic', 'living', 'forgotten', 'wild', 'contemporary'));
	END IF;
END $$;
--> statement-breakpoint
UPDATE "experiences" SET "offer" = 'discovery' WHERE "status" = 'live' AND "from_price_usd" IS NULL AND "offer" = 'paid';--> statement-breakpoint
UPDATE "experiences" SET "needs_booking" = true WHERE "id" IN ('train', 'coast-train-colombo-galle') AND NOT "needs_booking";--> statement-breakpoint
UPDATE "experiences" SET "offer" = 'editorial' WHERE "id" IN ('spice-garden-matale', 'lotus-tower', 'kandy-dance-show') AND "offer" <> 'editorial';
