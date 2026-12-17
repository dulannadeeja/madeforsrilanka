-- Kotiya 2.0: widen 9 stop limits (Dulan, 2026-12-17, decisions.md). Guarded: only rows still at the old values change, so it is safe twice.
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 2 WHERE id = 'udawalawe' AND min_nights = 1 AND max_nights = 1;
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 6 WHERE id = 'mirissa' AND min_nights = 2 AND max_nights = 5;
--> statement-breakpoint
UPDATE places SET min_nights = 2, max_nights = 6 WHERE id = 'trinco' AND min_nights = 2 AND max_nights = 4;
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 3 WHERE id = 'sinharaja' AND min_nights = 1 AND max_nights = 2;
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 3 WHERE id = 'yala' AND min_nights = 1 AND max_nights = 2;
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 4 WHERE id = 'kandy' AND min_nights = 1 AND max_nights = 3;
--> statement-breakpoint
UPDATE places SET min_nights = 1, max_nights = 6 WHERE id = 'galle' AND min_nights = 1 AND max_nights = 3;
--> statement-breakpoint
UPDATE places SET min_nights = 2, max_nights = 6 WHERE id = 'tangalle' AND min_nights = 2 AND max_nights = 5;
--> statement-breakpoint
UPDATE places SET min_nights = 2, max_nights = 6 WHERE id = 'bentota' AND min_nights = 2 AND max_nights = 5;
