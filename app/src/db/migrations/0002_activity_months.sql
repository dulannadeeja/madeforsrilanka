ALTER TABLE "experiences" ADD COLUMN "months" smallint[];--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "off_note" text;--> statement-breakpoint
-- Fill the months for a database that already has the sample content (a new database gets them from the seed).
UPDATE "experiences" SET "months" = ARRAY[0,1,2,3,4,5,6,7,10,11]::smallint[], "off_note" = 'The park closes from September to mid-October.' WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[6,7,8,9]::smallint[], "off_note" = 'The elephants gather July to October.' WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[10,11,0,1,2,3]::smallint[], "off_note" = 'May to November the whales are far out, so we don''t run it.' WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[10,11,0,1,2,3]::smallint[], "off_note" = 'The sea is rough from May to October.' WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4,5,6,7,8,9,10,11]::smallint[], "off_note" = 'January to April the river is too low.' WHERE "id" = 'rafting';
