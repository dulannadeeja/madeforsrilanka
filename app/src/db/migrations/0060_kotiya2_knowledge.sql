CREATE TABLE IF NOT EXISTS "clusters" (
	"id" text PRIMARY KEY NOT NULL,
	"region_id" text NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "experience_months" (
	"experience_id" text NOT NULL,
	"month" smallint NOT NULL,
	"score" smallint NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	"note" text,
	"is_sample" boolean DEFAULT true NOT NULL,
	CONSTRAINT "experience_months_experience_id_month_pk" PRIMARY KEY("experience_id","month"),
	CONSTRAINT "experience_months_score_check" CHECK ("experience_months"."score" between 0 and 100),
	CONSTRAINT "experience_months_month_check" CHECK ("experience_months"."month" between 0 and 11)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "itineraries" (
	"id" text PRIMARY KEY NOT NULL,
	"snapshot" jsonb NOT NULL,
	"rules_version" text NOT NULL,
	"data_version" text NOT NULL,
	"algo_version" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "location_months" (
	"place_id" text NOT NULL,
	"month" smallint NOT NULL,
	"score" smallint NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	"note" text,
	"is_sample" boolean DEFAULT true NOT NULL,
	CONSTRAINT "location_months_place_id_month_pk" PRIMARY KEY("place_id","month"),
	CONSTRAINT "location_months_score_check" CHECK ("location_months"."score" between 0 and 100),
	CONSTRAINT "location_months_month_check" CHECK ("location_months"."month" between 0 and 11)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "regions" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rule_versions" (
	"version" text PRIMARY KEY NOT NULL,
	"rules" jsonb NOT NULL,
	"reason" text NOT NULL,
	"by" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "skeletons" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"stages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"directions" text[] DEFAULT '{}' NOT NULL,
	"months" smallint[] DEFAULT '{}' NOT NULL,
	"who_for" text[] DEFAULT '{}' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"is_sample" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tags" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "thing_drives" (
	"thing_id" text NOT NULL,
	"stop_id" text NOT NULL,
	"km" integer,
	"minutes" integer,
	"source" text,
	"checked_on" date,
	CONSTRAINT "thing_drives_thing_id_stop_id_pk" PRIMARY KEY("thing_id","stop_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "thing_tags" (
	"thing_id" text NOT NULL,
	"tag_id" text NOT NULL,
	"strength" smallint DEFAULT 1 NOT NULL,
	CONSTRAINT "thing_tags_thing_id_tag_id_pk" PRIMARY KEY("thing_id","tag_id")
);
--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "minutes" smallint;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "min_age" smallint;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "rain_ok" boolean;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "indoor" boolean;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "iconic" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "region_id" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "cluster_id" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "roles" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "min_nights" smallint;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "ideal_nights" smallint;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "max_nights" smallint;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "max_strict" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'live' NOT NULL;--> statement-breakpoint
ALTER TABLE "road_legs" ADD COLUMN IF NOT EXISTS "allowed" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "road_legs" ADD COLUMN IF NOT EXISTS "scenic" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
DO $$ BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'clusters_region_id_regions_id_fk') THEN
		ALTER TABLE "clusters" ADD CONSTRAINT "clusters_region_id_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."regions"("id") ON DELETE no action ON UPDATE no action;
	END IF;
END $$;
--> statement-breakpoint
DO $$ BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'thing_tags_tag_id_tags_id_fk') THEN
		ALTER TABLE "thing_tags" ADD CONSTRAINT "thing_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE no action ON UPDATE no action;
	END IF;
END $$;
--> statement-breakpoint
-- Regions and each stop's region and stay role (builder, to confirm with Dulan; the seed does the same for a new database).
INSERT INTO "regions" ("id","name","kind") VALUES ('gateway','Gateway','gateway'),('culture','Cultural Triangle','culture'),('hills','Hill Country','hills'),('wildlife','Wildlife','wildlife'),('rainforest','Rainforest','rainforest'),('south-coast','South Coast','coast'),('east-coast','East Coast','coast') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'gateway', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('airport');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'culture', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('anuradhapura','polonnaruwa','sigiriya','kandy');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'hills', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('nuwara','ella');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'wildlife', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('udawalawe','yala');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'rainforest', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('sinharaja');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'south-coast', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('mirissa','galle','hikkaduwa','bentota','tangalle');
--> statement-breakpoint
UPDATE "places" SET "region_id" = 'east-coast', "roles" = ARRAY['stay'] WHERE "region_id" IS NULL AND "id" IN ('trinco','arugam');
