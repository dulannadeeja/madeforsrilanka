CREATE TABLE "quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"source" text NOT NULL,
	"kind" text NOT NULL,
	"trip_slug" text,
	"query" text NOT NULL,
	"lines" jsonb NOT NULL,
	"total_usd" integer NOT NULL,
	"due_now_usd" integer NOT NULL,
	"plan_request_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "quotes_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_plan_request_id_plan_requests_id_fk" FOREIGN KEY ("plan_request_id") REFERENCES "public"."plan_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- A sent plan keeps its price for 7 days (decisions.md 2026-12-05). Real setting, not a sample. A row that exists is kept.
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('quote.hold_days', 7, 'A sent plan keeps its price for this many days', false) ON CONFLICT ("key") DO NOTHING;