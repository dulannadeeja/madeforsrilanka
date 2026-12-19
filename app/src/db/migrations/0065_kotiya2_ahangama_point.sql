-- Ahangama map point: the approved Phase 2 draft (5.973, 80.364) replaces the old town point (80.37, about 600 m away).
-- Guarded: only the old point changes, so it is safe twice.
UPDATE "places" SET "lat" = 5.973, "lng" = 80.364 WHERE "id" = 'ahangama' AND "lng" = 80.37;
