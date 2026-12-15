-- Surf lesson months match Ride the Waves' routes (Dulan, 2026-12-12), SAMPLE for a guide to check: Weligama also in April (Nov–Apr route),
-- Arugam Bay also in October (May–Oct route). Best months (peak_months) stay as researched. Same as seed/things-new.json.
UPDATE "experiences" SET "months" = ARRAY[9,10,11,0,1,2,3]::smallint[] WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[4,5,6,7,8,9]::smallint[] WHERE "id" = 'arugam-bay-surf';
