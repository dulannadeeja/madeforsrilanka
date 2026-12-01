CREATE TYPE "public"."booking_kind" AS ENUM('trip', 'day_trip', 'car_hire');--> statement-breakpoint
CREATE TYPE "public"."booking_status" AS ENUM('pending_payment', 'deposit_paid', 'paid', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."effort" AS ENUM('Easy', 'Moderate', 'Hard');--> statement-breakpoint
CREATE TYPE "public"."hotel_level" AS ENUM('Simple', 'Boutique', 'Luxury');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('payhere', 'bank_transfer');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'paid', 'failed', 'refunded');--> statement-breakpoint
CREATE TABLE "booking_own_hotels" (
	"id" serial PRIMARY KEY NOT NULL,
	"booking_id" integer NOT NULL,
	"stop_place_id" text NOT NULL,
	"nights" smallint NOT NULL,
	"hotel_name" text,
	"town" text,
	"distance_km" integer,
	"extra_usd" integer,
	"confirmed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"ref" text NOT NULL,
	"kind" "booking_kind" NOT NULL,
	"guest_id" integer NOT NULL,
	"trip_slug" text,
	"arrival_date" text,
	"plan" jsonb NOT NULL,
	"price_lines" jsonb NOT NULL,
	"total_usd" integer NOT NULL,
	"due_now_usd" integer NOT NULL,
	"own_hotels" boolean DEFAULT false NOT NULL,
	"driver_guide_wish" text,
	"terms_version" text,
	"status" "booking_status" DEFAULT 'pending_payment' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE TABLE "driver_guides" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"languages" text NOT NULL,
	"years_with_guests" smallint,
	"home_area" text,
	"line" text,
	"photo" text,
	"written_ok" boolean DEFAULT false NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experience_options" (
	"id" serial PRIMARY KEY NOT NULL,
	"experience_id" text NOT NULL,
	"position" smallint NOT NULL,
	"name" text NOT NULL,
	"detail" text,
	"price_for_2_usd" integer NOT NULL,
	"extra_person_usd" integer NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiences" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"place_label" text NOT NULL,
	"place_id" text,
	"region" text,
	"time_text" text,
	"from_price_usd" integer,
	"best_months" text,
	"effort" "effort",
	"good_with_kids" boolean DEFAULT false NOT NULL,
	"feelings" text[] DEFAULT '{}' NOT NULL,
	"image" text,
	"is_day_trip" boolean DEFAULT false NOT NULL,
	"easier_choice" text,
	"details" jsonb,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"whatsapp" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hotels" (
	"id" serial PRIMARY KEY NOT NULL,
	"place_id" text NOT NULL,
	"level" "hotel_level" NOT NULL,
	"name" text NOT NULL,
	"is_partner_guesthouse" boolean DEFAULT false NOT NULL,
	"images" text[] DEFAULT '{}' NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "month_notes" (
	"month" smallint PRIMARY KEY NOT NULL,
	"note" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"booking_id" integer NOT NULL,
	"method" "payment_method" NOT NULL,
	"amount_usd" integer NOT NULL,
	"status" "payment_status" DEFAULT 'pending' NOT NULL,
	"provider_ref" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "places" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"parent_id" text,
	"area" text,
	"lat" double precision,
	"lng" double precision,
	"what" text,
	"more" text,
	"best_time_of_day" text,
	"best_months" text,
	"how_long" text,
	"how_hard" text,
	"temple_dress" boolean DEFAULT false NOT NULL,
	"images" text[] DEFAULT '{}' NOT NULL,
	"is_page" boolean DEFAULT false NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "price_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value_usd" double precision NOT NULL,
	"label" text NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "road_legs" (
	"a" text NOT NULL,
	"b" text NOT NULL,
	"km" integer,
	"minutes" integer,
	"pass_by" text,
	"toll_usd" integer DEFAULT 0 NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL,
	CONSTRAINT "road_legs_a_b_pk" PRIMARY KEY("a","b")
);
--> statement-breakpoint
CREATE TABLE "season_types" (
	"code" text PRIMARY KEY NOT NULL,
	"great_months" smallint[] NOT NULL,
	"ok_months" smallint[] NOT NULL,
	"ok_note" text,
	"bad_note" text
);
--> statement-breakpoint
CREATE TABLE "trip_days" (
	"id" serial PRIMARY KEY NOT NULL,
	"trip_slug" text NOT NULL,
	"variant" text DEFAULT 'main' NOT NULL,
	"position" smallint NOT NULL,
	"day_label" text NOT NULL,
	"place_text" text NOT NULL,
	"title" text NOT NULL,
	"effort" "effort" DEFAULT 'Easy' NOT NULL,
	"included" text[] DEFAULT '{}' NOT NULL,
	"add_ons" text[] DEFAULT '{}' NOT NULL,
	"note" text,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip_groups" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"position" smallint NOT NULL,
	"trip_slugs" text[] NOT NULL,
	"is_most_loved" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip_routes" (
	"trip_slug" text NOT NULL,
	"variant" text DEFAULT 'main' NOT NULL,
	"label" text,
	"place_ids" text[] NOT NULL,
	CONSTRAINT "trip_routes_trip_slug_variant_pk" PRIMARY KEY("trip_slug","variant")
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"plain_line" text,
	"old_name" text,
	"nights" smallint NOT NULL,
	"image" text,
	"pick_this_if" text,
	"lead" text,
	"best_for" text,
	"season_type" text,
	"best_months_text" text,
	"start_stops" text[] DEFAULT '{}' NOT NULL,
	"who_for" text[] DEFAULT '{}' NOT NULL,
	"themes" text[] DEFAULT '{}' NOT NULL,
	"is_pick" boolean DEFAULT false NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"redirect_to" text,
	"list_only_under_theme" text,
	"treatment_label" text,
	"treatment_per_person_usd" integer,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"seats" smallint NOT NULL,
	"big_bags" smallint NOT NULL,
	"image" text,
	"day_rate_usd" integer,
	"extra_km_usd" double precision,
	"line" text,
	"on_request" boolean DEFAULT false NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "booking_own_hotels" ADD CONSTRAINT "booking_own_hotels_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_guest_id_guests_id_fk" FOREIGN KEY ("guest_id") REFERENCES "public"."guests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "experience_options" ADD CONSTRAINT "experience_options_experience_id_experiences_id_fk" FOREIGN KEY ("experience_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_days" ADD CONSTRAINT "trip_days_trip_slug_trips_slug_fk" FOREIGN KEY ("trip_slug") REFERENCES "public"."trips"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_routes" ADD CONSTRAINT "trip_routes_trip_slug_trips_slug_fk" FOREIGN KEY ("trip_slug") REFERENCES "public"."trips"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_season_type_season_types_code_fk" FOREIGN KEY ("season_type") REFERENCES "public"."season_types"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "hotel_place_level" ON "hotels" USING btree ("place_id","level");--> statement-breakpoint
CREATE UNIQUE INDEX "trip_day_pos" ON "trip_days" USING btree ("trip_slug","variant","position");