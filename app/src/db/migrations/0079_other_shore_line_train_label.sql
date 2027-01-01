-- Builder choices rows 18 and 19 (Dulan, 2027-01-01): "Summer on the Other Shore" reads in its route order (old cities, east coast,
-- hills; the same as seed/kotiya2/skeletons.json), and the Ella train's label follows its 3.5 hours (was "7 h"). Guarded: only
-- the old values change, so it is safe twice.
UPDATE "skeletons" SET "plain_line" = 'Old cities, the east coast beaches and the hills, for the months when the south is wet.' WHERE "id" = 'summer-on-the-other-coast' AND "plain_line" = 'Old cities, hills and the east coast beaches, for the months when the south is wet.';--> statement-breakpoint
UPDATE "experiences" SET "time_text" = '3½ h' WHERE "id" = 'train' AND "time_text" = '7 h';
