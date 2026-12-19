-- The Ella train, Nanu Oya to Ella: about 3.5 hours = 210 minutes (Dulan 2026-12-19, answer 5; timetables show 3 to 3.5 hours).
-- Kotiya 2.0 plans with "minutes". The "7 h" label today's site shows and counts with (time_text) stays: Kotiya 1 is frozen.
-- Guarded: only an empty time changes, so it is safe twice.
UPDATE "experiences" SET "minutes" = 210 WHERE "id" = 'train' AND "minutes" IS NULL;
