CREATE TABLE "kotiya_answers" (
	"id" text PRIMARY KEY NOT NULL,
	"knowledge_version" text NOT NULL,
	"rules_version" text NOT NULL,
	"algo_version" text NOT NULL,
	"answers" jsonb NOT NULL,
	"result" text,
	"ip_hash" text,
	"kept_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kotiya_answers_id_check" CHECK ("kotiya_answers"."id" ~ '^[a-z0-9]{12}$')
);
--> statement-breakpoint
ALTER TABLE "kotiya_answers" ADD CONSTRAINT "kotiya_answers_knowledge_version_knowledge_snapshots_version_fk" FOREIGN KEY ("knowledge_version") REFERENCES "public"."knowledge_snapshots"("version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "kotiya_answers_place_idx" ON "kotiya_answers" USING btree ("ip_hash","created_at");--> statement-breakpoint
CREATE INDEX "kotiya_answers_created_idx" ON "kotiya_answers" USING btree ("created_at");