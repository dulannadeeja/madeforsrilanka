CREATE TABLE "knowledge_publishes" (
	"id" serial PRIMARY KEY NOT NULL,
	"version" text NOT NULL,
	"by" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "knowledge_snapshots" (
	"version" text PRIMARY KEY NOT NULL,
	"data" text NOT NULL,
	"format" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "knowledge_snapshots_version_check" CHECK ("knowledge_snapshots"."version" ~ '^[0-9a-f]{12}$')
);
--> statement-breakpoint
ALTER TABLE "knowledge_publishes" ADD CONSTRAINT "knowledge_publishes_version_knowledge_snapshots_version_fk" FOREIGN KEY ("version") REFERENCES "public"."knowledge_snapshots"("version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- A published copy and a publish are history (WP2-01): never changed, never deleted, never emptied, so a saved plan can
-- always be planned again from exactly the knowledge it was made with.
CREATE OR REPLACE FUNCTION kotiya_knowledge_frozen() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% cannot be changed: published knowledge is kept as it was', TG_TABLE_NAME;
END $$;--> statement-breakpoint
CREATE TRIGGER knowledge_snapshots_frozen BEFORE UPDATE OR DELETE ON "knowledge_snapshots" FOR EACH ROW EXECUTE FUNCTION kotiya_knowledge_frozen();--> statement-breakpoint
CREATE TRIGGER knowledge_publishes_frozen BEFORE UPDATE OR DELETE ON "knowledge_publishes" FOR EACH ROW EXECUTE FUNCTION kotiya_knowledge_frozen();--> statement-breakpoint
CREATE TRIGGER knowledge_snapshots_no_truncate BEFORE TRUNCATE ON "knowledge_snapshots" FOR EACH STATEMENT EXECUTE FUNCTION kotiya_knowledge_frozen();--> statement-breakpoint
CREATE TRIGGER knowledge_publishes_no_truncate BEFORE TRUNCATE ON "knowledge_publishes" FOR EACH STATEMENT EXECUTE FUNCTION kotiya_knowledge_frozen();
