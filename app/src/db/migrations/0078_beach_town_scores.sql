-- Ahangama and Hiriketiya take the month scores of their nearest big town until real data comes (Dulan, 2027-01-01, "Same
-- scores as Galle"): Ahangama = Galle, Hiriketiya = Mirissa (the same as seed/kotiya2/location-months.json). The sample
-- scores had them above Galle and Mirissa in every month, with no weather source. Safe twice: it copies the same rows.
UPDATE "location_months" AS a SET "score" = b."score", "closed" = b."closed", "note" = b."note" FROM "location_months" AS b WHERE a."place_id" = 'ahangama' AND b."place_id" = 'galle' AND a."month" = b."month";--> statement-breakpoint
UPDATE "location_months" AS a SET "score" = b."score", "closed" = b."closed", "note" = b."note" FROM "location_months" AS b WHERE a."place_id" = 'hiriketiya' AND b."place_id" = 'mirissa' AND a."month" = b."month";
