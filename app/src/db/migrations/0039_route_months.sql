ALTER TABLE "trip_routes" ADD COLUMN "months" smallint[];--> statement-breakpoint
-- Ride the Waves surfs in the south Nov–Apr and at Arugam Bay May–Oct: home and Kotiya use the route of the guest's month (Dulan, 2026-12-12). Same as seed/mockup-data.json (alt.mo).
UPDATE "trip_routes" SET "months" = ARRAY[10,11,0,1,2,3]::smallint[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w';
--> statement-breakpoint
UPDATE "trip_routes" SET "months" = ARRAY[4,5,6,7,8,9]::smallint[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's';
