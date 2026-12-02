CREATE TABLE "plan_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"trip_slug" text NOT NULL,
	"query" text NOT NULL,
	"follow_up" boolean DEFAULT false NOT NULL,
	"ip_hash" text,
	"sent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
