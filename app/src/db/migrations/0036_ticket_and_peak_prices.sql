-- Tickets are added up per included activity (decisions.md 2026-12-11), so the flat ticket prices per trip go.
DELETE FROM "price_settings" WHERE "key" IN ('tickets.adult_per_trip', 'tickets.child_2_11_per_trip');
--> statement-breakpoint
-- Christmas–New Year hotel nights (20 Dec–5 Jan) cost this much more: a SAMPLE until Dulan gives the real % (decisions.md 2026-12-11).
INSERT INTO "price_settings" ("key", "value_usd", "label", "is_sample") VALUES ('hotel.peak_percent', 50, 'SAMPLE: hotels cost this much more (%) each night from 20 Dec to 5 Jan', true) ON CONFLICT ("key") DO NOTHING;
