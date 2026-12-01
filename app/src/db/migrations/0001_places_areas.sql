CREATE TABLE "areas" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"position" smallint NOT NULL,
	"regions" text[] NOT NULL,
	"image" text,
	"line" text,
	"tip" text
);
--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "position" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "good_for_older" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "lat" double precision;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "lng" double precision;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "position" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "things_to_do" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "also_here" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
-- Fill the new columns for a database that already has the sample content (a new database gets them from the seed).
UPDATE "places" SET "position" = 0, "things_to_do" = ARRAY['sigiriya','dambulla','minneriya']::text[], "also_here" = ARRAY['sigiriya-rock','pidurangala','dambulla','minneriya']::text[] WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "places" SET "position" = 1, "things_to_do" = ARRAY['polonnaruwa']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "places" SET "position" = 2, "things_to_do" = ARRAY[]::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "places" SET "position" = 3, "things_to_do" = ARRAY['tooth']::text[], "also_here" = ARRAY['tooth','ella-train']::text[] WHERE "id" = 'kandy';
--> statement-breakpoint
UPDATE "places" SET "position" = 4, "things_to_do" = ARRAY['tea']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'nuwara';
--> statement-breakpoint
UPDATE "places" SET "position" = 5, "things_to_do" = ARRAY['adams','train']::text[], "also_here" = ARRAY['nine-arches','adams-peak','ella-train']::text[] WHERE "id" = 'ella';
--> statement-breakpoint
UPDATE "places" SET "position" = 6, "things_to_do" = ARRAY['yala']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "places" SET "position" = 7, "things_to_do" = ARRAY['udawalawe']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "places" SET "position" = 8, "things_to_do" = ARRAY['galle']::text[], "also_here" = ARRAY['galle-fort']::text[] WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "places" SET "position" = 9, "things_to_do" = ARRAY['whales','snorkel']::text[], "also_here" = ARRAY['whales']::text[] WHERE "id" = 'mirissa';
--> statement-breakpoint
UPDATE "places" SET "position" = 10, "things_to_do" = ARRAY[]::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'trinco';
--> statement-breakpoint
UPDATE "places" SET "position" = 11, "things_to_do" = ARRAY[]::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'arugam';
--> statement-breakpoint
UPDATE "places" SET "position" = 12, "things_to_do" = ARRAY['sigiriya']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'sigiriya-rock';
--> statement-breakpoint
UPDATE "places" SET "position" = 13, "things_to_do" = ARRAY[]::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'pidurangala';
--> statement-breakpoint
UPDATE "places" SET "position" = 14, "things_to_do" = ARRAY['dambulla']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'dambulla';
--> statement-breakpoint
UPDATE "places" SET "position" = 15, "things_to_do" = ARRAY['minneriya']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "places" SET "position" = 16, "things_to_do" = ARRAY['tooth']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'tooth';
--> statement-breakpoint
UPDATE "places" SET "position" = 17, "things_to_do" = ARRAY['train']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'ella-train';
--> statement-breakpoint
UPDATE "places" SET "position" = 18, "things_to_do" = ARRAY[]::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'nine-arches';
--> statement-breakpoint
UPDATE "places" SET "position" = 19, "things_to_do" = ARRAY['adams']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'adams-peak';
--> statement-breakpoint
UPDATE "places" SET "position" = 20, "things_to_do" = ARRAY['galle']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'galle-fort';
--> statement-breakpoint
UPDATE "places" SET "position" = 21, "things_to_do" = ARRAY['whales']::text[], "also_here" = ARRAY[]::text[] WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 0, "good_for_older" = true, "lat" = 6.37, "lng" = 81.52 WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 1, "good_for_older" = true, "lat" = 8.03, "lng" = 80.9 WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 2, "good_for_older" = true, "lat" = 6.47, "lng" = 80.89 WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 3, "good_for_older" = true, "lat" = 5.94, "lng" = 80.46 WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 4, "good_for_older" = false, "lat" = 6.14, "lng" = 80.1 WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 5, "good_for_older" = false, "lat" = 6.3, "lng" = 80.2 WHERE "id" = 'tube';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 6, "good_for_older" = false, "lat" = 7.957, "lng" = 80.76 WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 7, "good_for_older" = true, "lat" = 7.857, "lng" = 80.65 WHERE "id" = 'dambulla';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 8, "good_for_older" = true, "lat" = 7.294, "lng" = 80.641 WHERE "id" = 'tooth';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 9, "good_for_older" = false, "lat" = 7.94, "lng" = 81 WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 10, "good_for_older" = true, "lat" = 6.026, "lng" = 80.217 WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 11, "good_for_older" = true, "lat" = 7.05, "lng" = 80.85 WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 12, "good_for_older" = false, "lat" = 6.87, "lng" = 81.06 WHERE "id" = 'adams';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 13, "good_for_older" = true, "lat" = 6.95, "lng" = 80.78 WHERE "id" = 'tea';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 14, "good_for_older" = true, "lat" = 6.29, "lng" = 80.16 WHERE "id" = 'cook';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 15, "good_for_older" = true, "lat" = 6.31, "lng" = 80.18 WHERE "id" = 'homestay';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 16, "good_for_older" = false, "lat" = 6.33, "lng" = 80.26 WHERE "id" = 'falls';
--> statement-breakpoint
UPDATE "experiences" SET "position" = 17, "good_for_older" = false, "lat" = 6.99, "lng" = 80.41 WHERE "id" = 'rafting';
--> statement-breakpoint
INSERT INTO "areas" ("slug","name","position","regions","image","line","tip") SELECT 'south-coast','South coast',0,ARRAY['south']::text[],'mirissa-main','Whales, fort walls, jungle rivers and our home village.','Stay near Mirissa or Galle. Most of these pick you up from your hotel.' WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "areas" ("slug","name","position","regions","image","line","tip") SELECT 'cultural-triangle','Cultural triangle',1,ARRAY['cultural']::text[],'sigiriya-main','Rock palaces, cave temples and elephants by the old lakes.','Start early. By noon the rocks are hot and busy.' WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "areas" ("slug","name","position","regions","image","line","tip") SELECT 'kandy-hills','Kandy & the hill country',2,ARRAY['kandy','hills']::text[],'ella-main','Temple drums, tea hills and the slow train to Ella.','Bring a warm layer. Mornings in the hills are cool.' WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "areas" ("slug","name","position","regions","image","line","tip") SELECT 'yala','Yala & the south-east',3,ARRAY['yala']::text[],'yala-main','Leopards, elephants and wild coast.','Gate opening is the best time for leopards.' WHERE EXISTS (SELECT 1 FROM "trips") ON CONFLICT DO NOTHING;
