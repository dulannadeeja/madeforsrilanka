CREATE TABLE "guest_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"booking_id" integer,
	"source" text DEFAULT 'booking' NOT NULL,
	"text" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"price_usd" integer,
	"emailed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_requests_status_check" CHECK ("guest_requests"."status" in ('new', 'priced', 'done'))
);
--> statement-breakpoint
ALTER TABLE "guest_requests" ADD CONSTRAINT "guest_requests_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;