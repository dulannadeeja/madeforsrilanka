ALTER TABLE "experiences" ADD COLUMN "ticket_adult_usd" integer;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "ticket_child_usd" integer;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "ticket_group_usd" integer;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "ticket_is_sample" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "ticket_locked" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- The live database is not re-seeded, so fill the sample ticket prices here (Dulan, 2026-12-04). Same list as seed/ticket-prices.json.
UPDATE "experiences" SET "ticket_adult_usd" = 10, "ticket_child_usd" = 5, "ticket_group_usd" = 10 WHERE "id" = 'tooth';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 6, "ticket_child_usd" = 3, "ticket_group_usd" = 0 WHERE "id" = 'train';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 0, "ticket_child_usd" = 0, "ticket_group_usd" = 15 WHERE "id" = 'galle';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 3, "ticket_child_usd" = 0, "ticket_group_usd" = 0 WHERE "id" = 'tea';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 42, "ticket_child_usd" = 20, "ticket_group_usd" = 55 WHERE "id" = 'yala';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 35, "ticket_child_usd" = 20, "ticket_group_usd" = 15 WHERE "id" = 'sigiriya';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 10, "ticket_child_usd" = 5, "ticket_group_usd" = 10 WHERE "id" = 'dambulla';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 35, "ticket_child_usd" = 18, "ticket_group_usd" = 55 WHERE "id" = 'minneriya';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 25, "ticket_child_usd" = 12, "ticket_group_usd" = 0 WHERE "id" = 'cook';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 27, "ticket_child_usd" = 14, "ticket_group_usd" = 15 WHERE "id" = 'polonnaruwa';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 45, "ticket_child_usd" = 18, "ticket_group_usd" = 65 WHERE "id" = 'udawalawe';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 60, "ticket_child_usd" = 30, "ticket_group_usd" = 0 WHERE "id" = 'whales';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 25, "ticket_child_usd" = 15, "ticket_group_usd" = 0 WHERE "id" = 'snorkel';--> statement-breakpoint
UPDATE "experiences" SET "ticket_adult_usd" = 25, "ticket_child_usd" = 12, "ticket_group_usd" = 0 WHERE "id" = 'homestay';--> statement-breakpoint
-- Locked: the stop exists only for these (parks, rocks), so no Remove button (Dulan, 2026-12-04).
UPDATE "experiences" SET "ticket_locked" = true WHERE "id" IN ('yala', 'udawalawe', 'minneriya', 'sigiriya', 'polonnaruwa');
