-- The Bentota "Simple" sample hotel is Club Bentota (Dulan, 2026-12-13; sample, to check before real use).
UPDATE "hotels" SET "name" = 'Club Bentota' WHERE "place_id" = 'bentota' AND "level" = 'Simple' AND "name" = 'Heritance Ahungalla';
--> statement-breakpoint
-- The elephant ride is hidden everywhere (the owner's rule "no elephant rides", Dulan 2026-12-13).
UPDATE "experiences" SET "status" = 'hidden' WHERE "id" = 'elephant-ride';
--> statement-breakpoint
-- A Month in the Sun is great Dec–Sep (east coast in May–Sep), OK in Oct–Nov (Dulan, 2026-12-13).
UPDATE "season_types" SET "great_months" = ARRAY[11,0,1,2,3,4,5,6,7,8]::smallint[], "ok_months" = ARRAY[9,10]::smallint[], "ok_note" = 'Some rain is possible in October and November' WHERE "code" = 'M';
--> statement-breakpoint
-- Extras near the stop and along the way, for every trip (Dulan, 2026-12-13): each day's full list of add-ons, as in the seed.
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'quick-taste' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','minneriya','pidurangala']::text[] WHERE "trip_slug" = 'quick-taste' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'quick-taste' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['galle','unawatuna-jungle-beach','stilt-fishermen']::text[] WHERE "trip_slug" = 'quick-taste' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','koggala-kayak']::text[] WHERE "trip_slug" = 'quick-taste' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','minneriya','pidurangala']::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['udawalawe','kataragama','bundala']::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','unawatuna-jungle-beach','stilt-fishermen']::text[] WHERE "trip_slug" = 'the-classic' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['aukana','ayurveda','ritigala']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele','knuckles-trek']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','nine-arches','ravana-falls','ella-rock']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kataragama','bundala']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','thalpe-yoga','koggala-kayak','unawatuna-nights']::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'deep-dive' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['hurulu','wasgamuwa','aukana']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams-peak','horton-plains','tea-plucking']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['udawalawe','kataragama','bundala']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'full-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'honeymoon' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['pidurangala','aukana','ayurveda']::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','esala-perahera']::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','nine-arches','ravana-falls','udawattakele']::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['udawalawe']::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','weligama-surf','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'family-adventure' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kataragama','bundala']::text[] WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['snorkel','weligama-surf','hiriketiya']::text[] WHERE "trip_slug" = 'wildlife-whales' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'culture-temples' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['mihintale','aukana']::text[] WHERE "trip_slug" = 'culture-temples' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['esala-perahera']::text[] WHERE "trip_slug" = 'culture-temples' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele','knuckles-trek']::text[] WHERE "trip_slug" = 'culture-temples' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'culture-temples' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'south-coast-escape' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf']::text[] WHERE "trip_slug" = 'south-coast-escape' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'south-coast-escape' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['rafting']::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['train']::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['arugam-bay-surf','elephant-rock-muhudu','lahugala-elephants']::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['south-diving','unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['galle']::text[] WHERE "trip_slug" = 'adventure-4x4' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','knuckles-trek','udawattakele']::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ella-rock','nine-arches','ravana-falls','spice-garden-matale']::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak','unawatuna-nights','thalpe-yoga','madu-river']::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'slow-gentle' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['polonnaruwa','aukana','ayurveda']::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs','ritigala']::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show','esala-perahera']::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'green-season-east' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','esala-perahera']::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','adams-peak','horton-plains']::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches']::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['weligama-surf','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'ramayana-trail' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[] WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','nine-arches','ravana-falls','ella-rock']::text[] WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'tea-hills-trains' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'hills-sea-breeze' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[] WHERE "trip_slug" = 'hills-sea-breeze' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','nine-arches','ravana-falls','ella-rock']::text[] WHERE "trip_slug" = 'hills-sea-breeze' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['stilt-fishermen','thalpe-yoga','koggala-kayak','unawatuna-jungle-beach']::text[] WHERE "trip_slug" = 'hills-sea-breeze' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'hills-sea-breeze' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','koggala-kayak','stilt-fishermen']::text[] WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','secret-beach']::text[] WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'beach-romance' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['pidurangala','kaudulla','namal-uyana']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['aukana','ayurveda','ritigala']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams-peak','horton-plains','tea-plucking']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['udawalawe','kataragama','bundala']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','unawatuna-jungle-beach']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['madu-river','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'family-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['rafting']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['train','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kataragama','bundala']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','hiriketiya','coconut-tree-hill','secret-beach','rekawa-turtle-watch']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['koggala-kayak','unawatuna-nights','thalpe-yoga']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','madu-river']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 'w' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['rafting']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['train','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kumana-safari','gal-oya-boat-safari','elephant-rock-muhudu','lahugala-elephants']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['yala','kataragama','bundala']::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'surf-chill' AND "variant" = 's' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'ayurveda-beach' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['lunuganga']::text[] WHERE "trip_slug" = 'ayurveda-beach' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','weligama-surf','coconut-tree-hill']::text[] WHERE "trip_slug" = 'ayurveda-beach' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'ayurveda-beach' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['knuckles-trek','udawattakele','spice-garden-matale']::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ayurveda','namal-uyana','hurulu']::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['sigiriya','pidurangala','kaudulla','aukana']::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'kandy-perahera' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'kandy-stopover' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','esala-perahera']::text[] WHERE "trip_slug" = 'kandy-stopover' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['pidurangala','kaudulla','aukana']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ayurveda','ritigala','namal-uyana']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['wilpattu-leopard-safari','mihintale','hurulu']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','knuckles-trek','udawattakele']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['udawalawe','kataragama','bundala']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['rekawa-turtle-watch']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak','unawatuna-nights']::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 9;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'grand-island' AND "variant" = 'main' AND "position" = 10;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','knuckles-trek','udawattakele','spice-garden-matale']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','rekawa-turtle-watch']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak','unawatuna-nights','thalpe-yoga','madu-river']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 'w' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kandy-dance-show','esala-perahera','peradeniya-gardens','knuckles-trek']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['nine-arches','ravana-falls','adams','ella-rock','udawattakele','spice-garden-matale']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['arugam-bay-surf','kumana-safari','lahugala-elephants','gal-oya-boat-safari']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['polonnaruwa','minneriya','hurulu','kaudulla']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['pigeon-island-snorkel','trinco-whales']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kanniya-hot-springs']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['sigiriya','pidurangala','dambulla','aukana','ayurveda','ritigala']::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'winter-sun' AND "variant" = 's' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['lunuganga']::text[] WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','unawatuna-jungle-beach','stilt-fishermen','koggala-kayak','thalpe-yoga','unawatuna-nights']::text[] WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'ayurveda-retreat' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['polonnaruwa','aukana','ayurveda']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs','ritigala']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','esala-perahera','knuckles-trek']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['horton-plains','tea-plucking','gregory-lake']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'summer-island' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['sigiriya','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs','aukana']::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','esala-perahera','udawattakele']::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['elephant-transit-home']::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-family' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ayurveda','namal-uyana','hurulu']::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['minneriya','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['trinco-whales','nilaveli-marble-beach','pigeon-island-snorkel','koneswaram-temple','kanniya-hot-springs','aukana']::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'summer-honeymoon' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','udawattakele']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kataragama','bundala']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'christmas' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kataragama','elephant-transit-home']::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['snorkel','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','unawatuna-jungle-beach']::text[] WHERE "trip_slug" = 'wildlife-birds' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['sigiriya','pidurangala','kaudulla']::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['peradeniya-gardens','kandy-dance-show','knuckles-trek','udawattakele']::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['whales','weligama-surf','hiriketiya','coconut-tree-hill','secret-beach','rekawa-turtle-watch']::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'culture-calm' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','pidurangala','aukana']::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['tea','peradeniya-gardens','kandy-dance-show']::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['adams','ella-rock','nine-arches','ravana-falls']::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'island-to-island' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 0;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['pidurangala','village','namal-uyana']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 1;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['dambulla','minneriya','aukana']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 2;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['spice-garden-matale']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 3;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['kandy-dance-show','peradeniya-gardens','udawattakele']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 4;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 5;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['ravana-falls','ella-cooking','ella-zipline']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 6;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 7;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['elephant-transit-home']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 8;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY['unawatuna-jungle-beach','stilt-fishermen','koggala-kayak']::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 9;
--> statement-breakpoint
UPDATE "trip_days" SET "add_ons" = ARRAY[]::text[] WHERE "trip_slug" = 'little-trackers' AND "variant" = 'main' AND "position" = 10;
