ALTER TABLE "experiences" ADD COLUMN "slot" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "slot_alt" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "slot_fixed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Time slots of things to do (samples; decisions.md 2026-12-06).
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'afternoon', "slot_fixed" = true WHERE "id" = 'yala';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'tube';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'dambulla';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'tooth';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'adams';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'tea';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'cook';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'homestay';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'falls';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'rafting';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'pidurangala';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'hurulu';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'mihintale';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ritigala';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'aukana';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'balloon';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'village';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ayurveda';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'wasgamuwa';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'namal-uyana';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'elephant-ride';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'peradeniya-gardens';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'kandy-dance-show';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'udawattakele';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'spice-garden-matale';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = true WHERE "id" = 'pinnawala';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kitulgala-canyoning';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'knuckles-trek';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'tea-plucking';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'gregory-lake';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'morning', "slot_fixed" = false WHERE "id" = 'horton-plains';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'adams-peak';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'nine-arches';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ella-rock';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ravana-falls';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ella-zipline';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ella-cooking';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'lipton-seat';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'midday', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'elephant-transit-home';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'unawatuna-jungle-beach';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'hiriketiya';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'coconut-tree-hill';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'secret-beach';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'stilt-fishermen';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'koggala-kayak';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'madu-river';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kosgoda-turtles';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'rekawa-turtle-watch';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'bentota-watersports';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'lunuganga';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'hikkaduwa-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'south-diving';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kataragama';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'unawatuna-nights';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'thalpe-yoga';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'pigeon-island-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = true WHERE "id" = 'trinco-whales';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'koneswaram-temple';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kanniya-hot-springs';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'nilaveli-marble-beach';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'pasikudah-water-sports';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'batticaloa-lagoon';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kumana-safari';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'lahugala-elephants';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'elephant-rock-muhudu';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'gal-oya-boat-safari';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'jaffna-city-temples';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'delft-nainativu-islands';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'midday', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'jaffna-food';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'mannar-baobab-adams-bridge';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'vankalai-flamingos';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'colombo-tuk-tuk-tour';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'colombo-street-food-tour';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'colombo-cooking-class';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'gangaramaya-temple';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'colombo-national-museum';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'afternoon', "slot_alt" = 'evening', "slot_fixed" = false WHERE "id" = 'lotus-tower';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'negombo-lagoon-catamaran';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = 'afternoon', "slot_fixed" = false WHERE "id" = 'wilpattu-leopard-safari';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kalpitiya-dolphins';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'kalpitiya-kitesurfing';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'anawilundawa-birdwatching';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'coast-train-colombo-galle';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'morning', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'ratnapura-gem-mining';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'yoga-class-lanka';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'evening', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'vesak-lantern-festival';
--> statement-breakpoint
UPDATE "experiences" SET "slot" = 'sunrise', "slot_alt" = NULL, "slot_fixed" = false WHERE "id" = 'cycling-colombo-countryside';
