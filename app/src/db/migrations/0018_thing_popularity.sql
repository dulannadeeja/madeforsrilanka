ALTER TABLE "experiences" ADD COLUMN "popularity" smallint DEFAULT 0 NOT NULL;
--> statement-breakpoint
-- Popularity 0-100 from research/things-to-do/popularity.json (Dulan, 2026-12-05). A new database gets it from the seed (seed/popularity.json).
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 68 WHERE "id" = 'adams-peak';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'anawilundawa-birdwatching';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 66 WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 61 WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 41 WHERE "id" = 'aukana';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'ayurveda';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 11 WHERE "id" = 'balloon';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'batticaloa-lagoon';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'bentota-watersports';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 28 WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'coast-train-colombo-galle';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 48 WHERE "id" = 'coconut-tree-hill';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'colombo-cooking-class';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 44 WHERE "id" = 'colombo-national-museum';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 11 WHERE "id" = 'colombo-street-food-tour';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'colombo-tuk-tuk-tour';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 33 WHERE "id" = 'cook';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'cycling-colombo-countryside';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 72 WHERE "id" = 'dambulla';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 21 WHERE "id" = 'delft-nainativu-islands';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'elephant-ride';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 31 WHERE "id" = 'elephant-rock-muhudu';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 34 WHERE "id" = 'elephant-transit-home';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'ella-cooking';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 58 WHERE "id" = 'ella-rock';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'ella-zipline';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 42 WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'falls';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 29 WHERE "id" = 'gal-oya-boat-safari';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 80 WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'gangaramaya-temple';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 9 WHERE "id" = 'gregory-lake';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 18 WHERE "id" = 'hikkaduwa-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 44 WHERE "id" = 'hiriketiya';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'homestay';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 52 WHERE "id" = 'horton-plains';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 23 WHERE "id" = 'hurulu';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 42 WHERE "id" = 'jaffna-city-temples';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'jaffna-food';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'kalpitiya-dolphins';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 22 WHERE "id" = 'kalpitiya-kitesurfing';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'kandy-dance-show';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 28 WHERE "id" = 'kanniya-hot-springs';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 36 WHERE "id" = 'kataragama';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 39 WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'kitulgala-canyoning';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 50 WHERE "id" = 'knuckles-trek';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 12 WHERE "id" = 'koggala-kayak';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 33 WHERE "id" = 'koneswaram-temple';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 29 WHERE "id" = 'kosgoda-turtles';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 39 WHERE "id" = 'kumana-safari';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'lahugala-elephants';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 38 WHERE "id" = 'lipton-seat';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 60 WHERE "id" = 'little-adams-peak';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'lotus-tower';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 32 WHERE "id" = 'lunuganga';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 40 WHERE "id" = 'madu-river';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 31 WHERE "id" = 'mannar-baobab-adams-bridge';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 40 WHERE "id" = 'mihintale';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 30 WHERE "id" = 'namal-uyana';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'negombo-lagoon-catamaran';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 24 WHERE "id" = 'nilaveli-marble-beach';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 49 WHERE "id" = 'nine-arches';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 26 WHERE "id" = 'pasikudah-water-sports';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 55 WHERE "id" = 'peradeniya-gardens';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 49 WHERE "id" = 'pidurangala';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 20 WHERE "id" = 'pigeon-island-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'pinnawala';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 63 WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 11 WHERE "id" = 'rafting';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 14 WHERE "id" = 'ratnapura-gem-mining';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 43 WHERE "id" = 'ravana-falls';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 26 WHERE "id" = 'rekawa-turtle-watch';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 29 WHERE "id" = 'ritigala';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 34 WHERE "id" = 'secret-beach';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 89 WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 46 WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'south-diving';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'spice-garden-matale';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 46 WHERE "id" = 'stilt-fishermen';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 56 WHERE "id" = 'tea';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 11 WHERE "id" = 'tea-plucking';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'thalpe-yoga';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 89 WHERE "id" = 'tooth';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 34 WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 33 WHERE "id" = 'trinco-whales';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'tube';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 62 WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 26 WHERE "id" = 'udawattakele';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 36 WHERE "id" = 'unawatuna-jungle-beach';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 11 WHERE "id" = 'unawatuna-nights';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'vankalai-flamingos';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'vesak-lantern-festival';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 16 WHERE "id" = 'village';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 29 WHERE "id" = 'wasgamuwa';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 42 WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 67 WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 50 WHERE "id" = 'wilpattu-leopard-safari';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 78 WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "popularity" = 0 WHERE "id" = 'yoga-class-lanka';
