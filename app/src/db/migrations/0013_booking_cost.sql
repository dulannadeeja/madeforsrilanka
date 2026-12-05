ALTER TABLE "bookings" ADD COLUMN "cost_usd" integer;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "cost_lines" jsonb;