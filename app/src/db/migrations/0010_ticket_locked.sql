ALTER TABLE "experiences" ADD COLUMN "ticket_locked" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Locked: the stop exists only for these (parks, rocks), so no Remove button (Dulan, 2026-12-04). Same list as seed/ticket-prices.json _locked.
UPDATE "experiences" SET "ticket_locked" = true WHERE "id" IN ('yala', 'udawalawe', 'minneriya', 'sigiriya', 'polonnaruwa');
