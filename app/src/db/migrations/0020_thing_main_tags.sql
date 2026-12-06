-- A thing's first tag is its main interest for Kotiya's picks (decisions.md 2026-12-05): whale watching is wildlife first, Galle Fort history first.
UPDATE "experiences" SET "feelings" = ARRAY['wild','beach']::text[] WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "feelings" = ARRAY['hist','rom']::text[] WHERE "id" = 'galle';
