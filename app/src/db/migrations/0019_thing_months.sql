ALTER TABLE "experiences" ADD COLUMN "peak_months" smallint[];
--> statement-breakpoint
-- A thing is left out of a month only when it really can't run then; best months only move it up in Kotiya's picks (decisions.md 2026-12-05).
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[11,0,1,2,3,4]::smallint[], "peak_months" = ARRAY[11,0,1,2,3,4]::smallint[] WHERE "id" = 'adams-peak';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[10,11,0,1,2,3]::smallint[] WHERE "id" = 'anawilundawa-birdwatching';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4,5,6,7,8]::smallint[], "peak_months" = ARRAY[4,5,6,7,8]::smallint[] WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[10,11,0,1,2,3]::smallint[], "peak_months" = ARRAY[10,11,0,1,2,3]::smallint[] WHERE "id" = 'balloon';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[9,10,11,0,1,2,3,4]::smallint[] WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[9,10,11,0,1,2,3]::smallint[], "peak_months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "id" = 'delft-nainativu-islands';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[2,3,4,5,6]::smallint[] WHERE "id" = 'elephant-ride';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[0,1,2]::smallint[] WHERE "id" = 'ella-rock';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[6,7]::smallint[], "peak_months" = ARRAY[7]::smallint[] WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[2,3,4,5,6]::smallint[] WHERE "id" = 'gal-oya-boat-safari';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[0,1,2]::smallint[] WHERE "id" = 'horton-plains';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[1,2,3,4,5]::smallint[] WHERE "id" = 'hurulu';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[10,11,0,1,2]::smallint[], "peak_months" = ARRAY[10,11,0,1,2]::smallint[] WHERE "id" = 'kalpitiya-dolphins';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[4,5,6,7,8,9]::smallint[] WHERE "id" = 'kalpitiya-kitesurfing';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[9,10,11]::smallint[] WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[0,1,2]::smallint[] WHERE "id" = 'knuckles-trek';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[3,4,5,6]::smallint[] WHERE "id" = 'kumana-safari';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4,5,6,7,8,9]::smallint[], "peak_months" = ARRAY[4,5,6,7,8,9]::smallint[] WHERE "id" = 'nilaveli-marble-beach';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4,5,6,7,8]::smallint[], "peak_months" = ARRAY[4,5,6,7,8]::smallint[] WHERE "id" = 'pigeon-island-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[2,3,4,5,6]::smallint[] WHERE "id" = 'rekawa-turtle-watch';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[11,0,1,2,3]::smallint[] WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[11,0,1,2,3]::smallint[], "peak_months" = ARRAY[11,0,1,2,3]::smallint[] WHERE "id" = 'vankalai-flamingos';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4]::smallint[], "peak_months" = ARRAY[4]::smallint[] WHERE "id" = 'vesak-lantern-festival';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[4,5,6,7,8]::smallint[] WHERE "id" = 'wasgamuwa';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[9,10,11,0,1,2]::smallint[], "peak_months" = ARRAY[9,10,11,0,1,2]::smallint[] WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "months" = NULL, "peak_months" = ARRAY[4,5,6,7,8]::smallint[] WHERE "id" = 'wilpattu-leopard-safari';
