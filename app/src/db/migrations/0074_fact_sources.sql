CREATE TABLE "fact_sources" (
	"thing_id" text NOT NULL,
	"fact" text NOT NULL,
	"source" text NOT NULL,
	"checked_on" date,
	CONSTRAINT "fact_sources_thing_id_fact_pk" PRIMARY KEY("thing_id","fact"),
	CONSTRAINT "fact_sources_fact_check" CHECK ("fact_sources"."fact" in ('months', 'minutes', 'min_age', 'effort', 'kids')),
	CONSTRAINT "fact_sources_source_check" CHECK (length(trim("fact_sources"."source")) > 0)
);
--> statement-breakpoint
ALTER TABLE "fact_sources" ADD CONSTRAINT "fact_sources_thing_id_experiences_id_fk" FOREIGN KEY ("thing_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;