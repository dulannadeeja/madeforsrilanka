-- A Month in the Sun shows to every guest; its Ayurveda treatments become an option (Dulan, 2026-12-11 and 2026-12-13).
-- The card words no longer promise Ayurveda; the treatment price stays on the trip (ticked with the Ayurveda tile or on the trip page).
UPDATE "trips" SET "plain_line" = 'easy days, three beach weeks, Ayurveda if you like',
  "lead" = 'Four weeks away from the cold: easy days in the hills, then three slow weeks by the sea, with Ayurveda if you like.',
  "start_stops" = ARRAY['Kandy','Tea hills','Tangalle','Two beach weeks']::text[]
WHERE "slug" = 'winter-sun';
--> statement-breakpoint
-- Plans saved before 2026-12-13 always had the treatments: mark them ticked (ayx=1), in the place planToQuery puts it
-- (before needs, own, up, lang, route, adds, drop, hs, xn, cut, sug, pk), so a held price still matches its plan exactly.
UPDATE "quotes" SET "query" = CASE
  WHEN "query" ~ '&(needs|own|up|lang|route|adds|drop|hs|xn|cut|sug|pk)=' THEN regexp_replace("query", '&(needs|own|up|lang|route|adds|drop|hs|xn|cut|sug|pk)=', '&ayx=1&\1=')
  ELSE "query" || '&ayx=1' END
WHERE "trip_slug" = 'winter-sun' AND "query" !~ '(^|&)ayx=1(&|$)';
--> statement-breakpoint
UPDATE "bookings" SET "plan" = jsonb_set("plan", '{query}', to_jsonb(CASE
  WHEN "plan"->>'query' ~ '&(needs|own|up|lang|route|adds|drop|hs|xn|cut|sug|pk)=' THEN regexp_replace("plan"->>'query', '&(needs|own|up|lang|route|adds|drop|hs|xn|cut|sug|pk)=', '&ayx=1&\1=')
  ELSE ("plan"->>'query') || '&ayx=1' END))
WHERE "trip_slug" = 'winter-sun' AND "plan"->>'query' IS NOT NULL AND "plan"->>'query' !~ '(^|&)ayx=1(&|$)';
