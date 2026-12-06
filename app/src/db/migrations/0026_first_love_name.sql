-- Heart of the Island still said "All of The Classic", an old trip name guests never see elsewhere; the trip is "First Love" (decisions.md 2026-12-06).
UPDATE "trips" SET "start_stops" = array_replace("start_stops", 'All of The Classic', 'All of First Love'), "lead" = replace("lead", 'All of The Classic', 'All of First Love')
WHERE 'All of The Classic' = ANY("start_stops") OR "lead" LIKE '%All of The Classic%';
