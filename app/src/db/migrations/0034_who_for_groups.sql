-- Who each trip is for (Dulan, 2026-12-11, final review): a trip lists every group it really suits.
UPDATE "trips" SET "who_for" = ARRAY['families','couples','slow']::text[] WHERE "slug" = 'summer-family';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['couples','families','solo','friends']::text[] WHERE "slug" = 'full-island';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['families','couples','friends','solo']::text[] WHERE "slug" = 'ramayana-trail';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['couples','slow']::text[] WHERE "slug" = 'beach-romance';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['friends','solo','couples']::text[] WHERE "slug" = 'surf-chill';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['families','couples','friends','slow','solo']::text[] WHERE "slug" = 'kandy-perahera';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['solo','couples','slow','friends']::text[] WHERE "slug" = 'kandy-stopover';
--> statement-breakpoint
UPDATE "trips" SET "who_for" = ARRAY['couples','families','friends']::text[] WHERE "slug" = 'christmas';
