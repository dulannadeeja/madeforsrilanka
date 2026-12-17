-- Hide 3 products Dulan removed (Dulan, 2026-12-18): the spice garden (Matale), Lotus Tower and the Kandy dance show.
-- Hidden = not listed and not offered as a new add-on; a trip or saved plan that already has one still shows and prices it.
-- Guarded: only rows not yet hidden change, so it is safe twice. A new database gets the same from the seed (things-added.json "hidden").
UPDATE "experiences" SET "status" = 'hidden' WHERE "id" IN ('spice-garden-matale', 'lotus-tower', 'kandy-dance-show') AND "status" <> 'hidden';
