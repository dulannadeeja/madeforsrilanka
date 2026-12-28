-- Kotiya 2.0 (WP1-15 review): 4 day trips whose time label is the whole day from the pickup town, road included ("pk" in
-- seed/things-new.json and the mockup): Ratnapura gem mines 6 h (from Colombo), Mannar 6 h (from Anuradhapura), Knuckles 8 h (from
-- Kandy), the hidden waterfalls by 4x4 7 h (south coast). Kotiya 2.0 adds no road for them. Interim until Dulan gives their time at
-- the place (Dulan 2026-12-28, "I will give the times"); then "minutes" gets his value and the flag goes. Today's site (Kotiya 1) does
-- not read it. Guarded: safe to run twice.
ALTER TABLE "experiences" ADD COLUMN IF NOT EXISTS "road_included" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "experiences" SET "road_included" = true WHERE "id" IN ('ratnapura-gem-mining', 'mannar-baobab-adams-bridge', 'knuckles-trek', 'falls') AND "road_included" = false;
