ALTER TABLE "trips" ADD COLUMN "plain_name" text;--> statement-breakpoint
-- The live database is not re-seeded, so fill the plain names here (Dulan, 2026-12-03). Same list as seed/plain-names.json.
UPDATE "trips" SET "plain_name" = '1-Week Sri Lanka Tour with Driver-Guide' WHERE "slug" = 'the-classic';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '11-Day Sri Lanka Tour: Old Cities & Hills' WHERE "slug" = 'deep-dive';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '2-Week Sri Lanka Tour with Beach Days' WHERE "slug" = 'full-island';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '10-Day Sri Lanka Honeymoon Tour' WHERE "slug" = 'honeymoon';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '6-Day Sri Lanka Wildlife & Whale Tour' WHERE "slug" = 'wildlife-whales';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '13-Day Relaxed Sri Lanka Tour' WHERE "slug" = 'slow-gentle';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '9-Day Sri Lanka Tour with East Coast Beach' WHERE "slug" = 'green-season-east';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '8-Day Ramayana Trail Tour in Sri Lanka' WHERE "slug" = 'ramayana-trail';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '5-Day Kandy, Tea Hills & Ella Train Tour' WHERE "slug" = 'tea-hills-trains';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '5-Day Galle & South Coast Beach Tour' WHERE "slug" = 'beach-romance';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '13-Day Sri Lanka Family Tour' WHERE "slug" = 'family-island';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '11-Day Sri Lanka Surf & Adventure Tour' WHERE "slug" = 'surf-chill';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '7-Day Kandy Perahera Festival Tour' WHERE "slug" = 'kandy-perahera';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = 'Kandy Stopover Tour: 2 Nights' WHERE "slug" = 'kandy-stopover';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '3-Week Sri Lanka Tour with Beach Week' WHERE "slug" = 'grand-island';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '4-Week Sri Lanka Tour: Ayurveda & Beach' WHERE "slug" = 'winter-sun';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '2-Week Ayurveda Retreat in Sri Lanka' WHERE "slug" = 'ayurveda-retreat';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '13-Day Sri Lanka East Coast & Elephants' WHERE "slug" = 'summer-island';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '2-Week Sri Lanka Family Tour, East Coast' WHERE "slug" = 'summer-family';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '11-Day East Coast Sri Lanka Honeymoon' WHERE "slug" = 'summer-honeymoon';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '13-Day Sri Lanka Christmas Tour' WHERE "slug" = 'christmas';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '11-Day Sri Lanka Birds & Wildlife Tour' WHERE "slug" = 'wildlife-birds';--> statement-breakpoint
UPDATE "trips" SET "plain_name" = '13-Day Sri Lanka Tour with Ayurveda Days' WHERE "slug" = 'culture-calm';
