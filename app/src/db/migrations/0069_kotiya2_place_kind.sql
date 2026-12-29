ALTER TABLE "experiences" ADD COLUMN "place_kind" text DEFAULT 'place' NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_place_kind_check" CHECK ("experiences"."place_kind" in ('place', 'stay'));--> statement-breakpoint
-- Where a thing happens (Dulan, 2026-12-29): these two happen where the guest stays or all over the island, so they have no map point.
UPDATE "experiences" SET "place_kind" = 'stay' WHERE "id" IN ('yoga-class-lanka', 'vesak-lantern-festival');--> statement-breakpoint
-- NOT VALID: the point rules apply to every new or changed row; old rows are not checked here, so this migration can
-- never fail on the live database. The Kotiya data check (knowledge/check.ts) checks the seeded data, which the live rows
-- were filled from; a read-only check of the live rows is in HANDOVER.md. A later change to an old bad row would fail.
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_point_check" CHECK (("experiences"."lat" is null) = ("experiences"."lng" is null) and ("experiences"."lat" is null or ("experiences"."lat" between 5.85 and 9.9 and "experiences"."lng" between 79.5 and 81.95))) NOT VALID;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_place_point_check" CHECK ("experiences"."place_kind" <> 'place' or "experiences"."lat" is not null) NOT VALID;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_stay_place_check" CHECK ("experiences"."place_kind" <> 'stay' or ("experiences"."lat" is null and "experiences"."drive_stop" is null)) NOT VALID;
