/**
 * MadeForSriLanka database (phase 1). Plan: app/PLAN.md step 2.
 * Rules: decisions.md, website/product-truth.md.
 * - Money is whole US dollars (integer columns ending in `_usd`).
 * - `is_sample = true` marks data that is a sample until the owner gives real values.
 */
import { relations, sql } from "drizzle-orm";
import {
  boolean, check, date, doublePrecision, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, smallint, text, timestamp, uniqueIndex,
} from "drizzle-orm/pg-core";

export const effortEnum = pgEnum("effort", ["Easy", "Moderate", "Hard"]);
export const hotelLevelEnum = pgEnum("hotel_level", ["Simple", "Boutique", "Luxury"]);

/* ---------- Places and the road between them ---------- */

/** Main stops (no parent) and famous sights (parent = the stop they are in). Ids are the URL slugs. */
export const places = pgTable("places", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  parentId: text("parent_id"),
  area: text("area"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  what: text("what"),
  more: text("more"),
  bestTimeOfDay: text("best_time_of_day"),
  bestMonths: text("best_months"),
  howLong: text("how_long"),
  howHard: text("how_hard"),
  templeDress: boolean("temple_dress").notNull().default(false),
  images: text("images").array().notNull().default([]),
  isPage: boolean("is_page").notNull().default(false), // has a public place page
  position: smallint("position").notNull().default(0), // order on the Places page
  thingsToDo: text("things_to_do").array().notNull().default([]), // experience ids shown under "Things to do here"
  alsoHere: text("also_here").array().notNull().default([]), // famous sights listed under "Also in <place>"
  isSample: boolean("is_sample").notNull().default(true),
  // A route stop (Dulan, 2026-12-15, stops in the database; lib/trips/stops.ts): beach, hill or other (null: not a stop); a beach's coast
  // (east or south-west) and the order its coast's beaches get extra beach nights (null: none).
  stopKind: text("stop_kind"),
  coast: text("coast"),
  extraNights: smallint("extra_nights"),
  // Kotiya 2.0 (plan 2026-12-17, task 2). No foreign keys here, so old migration tests can rebuild places. Nights stay null until Phase 2.
  regionId: text("region_id"),
  clusterId: text("cluster_id"),
  roles: text("roles").array().notNull().default([]), // what the stop is used for: stay, ...
  minNights: smallint("min_nights"),
  idealNights: smallint("ideal_nights"),
  maxNights: smallint("max_nights"),
  maxStrict: boolean("max_strict").notNull().default(false),
  status: text("status").notNull().default("live"),
  // Kotiya 2.0 stop kind (beach, hill or other) of the 24 launch stops. Kotiya 1 reads only stop_kind, so the 7 new stops stay invisible to it.
  stayKind: text("stay_kind"),
}, (t) => [check("places_stay_kind_check", sql`${t.stayKind} in ('beach', 'hill', 'other')`)]);

/** Town names in day text → our stop ids; the first match by position wins (Dulan, 2026-12-15; lib/trips/stops.ts). */
export const stopWords = pgTable("stop_words", {
  position: smallint("position").primaryKey(),
  word: text("word").notNull(),
  placeId: text("place_id").notNull(), // a place id (stops.test.ts checks it; no foreign key, so old migration tests can rebuild places)
});

/** Road legs between two stops: km, minutes, towns you pass, expressway toll. Stored once per pair (a < b). */
export const roadLegs = pgTable("road_legs", {
  a: text("a").notNull(),
  b: text("b").notNull(),
  km: integer("km"),
  minutes: integer("minutes"),
  passBy: text("pass_by"),
  tollUsd: integer("toll_usd").notNull().default(0),
  isSample: boolean("is_sample").notNull().default(true),
  // Where the time came from: "map" (OpenStreetMap time x factor + 15%) or "research" (web sources + 15%, kept when longer); decisions.md 2026-12-06.
  source: text("source"),
  measuredOn: date("measured_on"),
  allowed: boolean("allowed").notNull().default(true), // Kotiya 2.0: may a route use this leg
  scenic: boolean("scenic").notNull().default(false),
}, (t) => [primaryKey({ columns: [t.a, t.b] })]);

/* ---------- Things to do ---------- */

/**
 * Things to do. The id is the page address (/things-to-do/<id>) and trips, places, bookings and held prices use it,
 * so it never changes (a database trigger stops it) and a used thing is hidden, never deleted (`lib/things/admin.ts`; Dulan, 2026-12-05).
 * Database triggers (migration 0014) also stop a trip day or place from pointing to a thing that does not exist.
 */
export const experiences = pgTable("experiences", {
  id: text("id").primaryKey(), // lowercase words joined by "-", e.g. "nine-arches"
  // "live" = shown everywhere; "hidden" = not listed and not sold new, but still shown and priced where a trip or a saved plan already has it
  status: text("status").notNull().default("live"),
  name: text("name").notNull(),
  placeLabel: text("place_label").notNull(),
  placeId: text("place_id"),
  region: text("region"),
  timeText: text("time_text"),
  fromPriceUsd: integer("from_price_usd"),
  bestMonths: text("best_months"),
  effort: effortEnum("effort"),
  goodWithKids: boolean("good_with_kids").notNull().default(false),
  position: smallint("position").notNull().default(0), // order on the Things to do page
  goodForOlder: boolean("good_for_older").notNull().default(false), // "Good for older travellers"; with Easy, shown under "Easy and slow"
  months: smallint("months").array(), // months it runs (0–11); null = all year. Only a real closed season (Dulan, 2026-12-05)
  peakMonths: smallint("peak_months").array(), // its best months (0–11): Kotiya's picks move it up a little then; null = none known
  offNote: text("off_note"), // why it doesn't run in the other months
  lat: doublePrecision("lat"), // map pin (approximate, sample)
  lng: doublePrecision("lng"),
  feelings: text("feelings").array().notNull().default([]),
  image: text("image"),
  isDayTrip: boolean("is_day_trip").notNull().default(false),
  // How popular it is with travellers, 0–100 (research/things-to-do/popularity.json): Kotiya's picks show the most popular match first (Dulan, 2026-12-05)
  popularity: smallint("popularity").notNull().default(0),
  // "Anything special?" (Dulan, 2026-12-15: lists into data; seed/thing-chips.json): the chip this thing answers and its rank among that chip's
  // things (the first one a trip can add is ticked). null: none.
  chip: text("chip"),
  chipRank: smallint("chip_rank"),
  // Closed in the guest's month: the nearby things to offer instead, the first one open then (Dulan, 2026-12-06 and 2026-12-11).
  openInstead: text("open_instead").array().notNull().default([]),
  // In these months the included thing swaps on its trip day (Dulan, 2026-12-13/14; in the database since 2026-12-15; lib/trips/swap.ts):
  // day_swap_to takes its place (null: it becomes an extra of that day). day_swap_months null: never swaps.
  daySwapTo: text("day_swap_to"),
  daySwapMonths: smallint("day_swap_months").array(),
  easierChoice: text("easier_choice"), // shown on a hard day when "Easy walking" is ticked
  details: jsonb("details"), // highlights, included, not included, timeline, bring, access, age, tip…
  // Ticket cost when it is included in a trip (USD, our cost; Dulan, 2026-12-04). Removing it takes this off the trip's tickets line.
  // null = nothing to take off (no Remove button). Under 6 free; 12+ pay the adult price.
  ticketAdultUsd: integer("ticket_adult_usd"),
  ticketChildUsd: integer("ticket_child_usd"), // ages 6–11
  ticketGroupUsd: integer("ticket_group_usd"), // jeep, boat or site guide, once per group
  ticketIsSample: boolean("ticket_is_sample").notNull().default(true),
  // Road km from the stop to it and back (OpenStreetMap, measured 2026-12-06; decisions.md 2026-12-04 and 2026-12-06).
  // null = not looked up yet: estimated from the map points.
  kmFromStay: integer("km_from_stay"),
  kmCheckedAt: timestamp("km_checked_at", { withTimezone: true }),
  // The side trip from its nearest stop (OpenStreetMap, decisions.md 2026-12-06): that stop and the one-way drive in minutes (map x factor + 15%).
  driveStop: text("drive_stop"),
  driveMinutes: integer("drive_minutes"),
  // Its time slot in a day (sunrise, morning, midday, afternoon, evening), another slot that also works, and whether its time is fixed
  // (a gate, a boat, a train, a show). From its own hint; samples until the owner checks (decisions.md 2026-12-06).
  slot: text("slot"),
  slotAlt: text("slot_alt"),
  slotFixed: boolean("slot_fixed").notNull().default(false),
  ticketLocked: boolean("ticket_locked").notNull().default(false), // the stop exists only for it (parks, rocks): no Remove button (Dulan, 2026-12-04)
  // Kotiya 2.0 (plan 2026-12-17, task 2); null until Phase 2 fills them: how long it takes (minutes), youngest age, wet-day and indoor use, a must-see.
  minutes: smallint("minutes"),
  minAge: smallint("min_age"),
  rainOk: boolean("rain_ok"),
  indoor: boolean("indoor"),
  iconic: boolean("iconic").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(true),
  // Kotiya 2.0 catalogue layers (plan 2026-12-17 phase 3, task 1; debate 2026-12-18, builder, to confirm with Dulan).
  // offer: paid (we sell it), discovery (shown with no price), specialist, editorial (story only), withheld. Kotiya plans paid and discovery only.
  offer: text("offer").notNull().default("paid"),
  // factStatus: checked (facts approved), draft (a research item before its wave), withheld.
  factStatus: text("fact_status").notNull().default("checked"),
  lastChecked: date("last_checked"),
  parentId: text("parent_id"), // a variant's main thing
  needsBooking: boolean("needs_booking").notNull().default(false),
  pillar: text("pillar"), // editorial only (scenic, living, forgotten, wild, contemporary); the planner never uses it
  // Its time label is the whole day trip from the pickup town, road included (Kotiya 2.0 adds no road for it). Interim for 4 day
  // trips until Dulan gives their time at the place (WP1-15 review; Dulan 2026-12-28, "I will give the times"); then minutes gets it.
  roadIncluded: boolean("road_included").notNull().default(false),
  // Where it happens (Dulan, 2026-12-29): "place" = at one place, so it needs a map point; "stay" = where the guest stays
  // (or all over the island, e.g. a yoga class, Vesak lanterns): no point and no nearest stop, no driving.
  placeKind: text("place_kind").notNull().default("place"),
}, (t) => [
  check("experiences_place_kind_check", sql`${t.placeKind} in ('place', 'stay')`),
  // a map point has both numbers and is inside Sri Lanka (box 5.85–9.9 N, 79.5–81.95 E; builder, to confirm with Dulan)
  check("experiences_point_check", sql`(${t.lat} is null) = (${t.lng} is null) and (${t.lat} is null or (${t.lat} between 5.85 and 9.9 and ${t.lng} between 79.5 and 81.95))`),
  check("experiences_place_point_check", sql`${t.placeKind} <> 'place' or ${t.lat} is not null`),
  check("experiences_stay_place_check", sql`${t.placeKind} <> 'stay' or (${t.lat} is null and ${t.driveStop} is null)`),
  check("experiences_status_check", sql`${t.status} in ('live', 'hidden')`),
  check("experiences_id_check", sql`${t.id} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  check("experiences_offer_check", sql`${t.offer} in ('paid', 'discovery', 'specialist', 'editorial', 'withheld')`),
  check("experiences_fact_status_check", sql`${t.factStatus} in ('checked', 'draft', 'withheld')`),
  check("experiences_pillar_check", sql`${t.pillar} is null or ${t.pillar} in ('scenic', 'living', 'forgotten', 'wild', 'contemporary')`),
]);

/** Areas on the Things to do page (South coast, Cultural triangle…): the experience regions they cover. Shown when they have 4+ things to do. */
export const areas = pgTable("areas", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  position: smallint("position").notNull(),
  regions: text("regions").array().notNull(),
  image: text("image"),
  line: text("line"),
  tip: text("tip"),
});

/** Price options for an experience: base price for 2 people + price for each extra person. */
export const experienceOptions = pgTable("experience_options", {
  id: serial("id").primaryKey(),
  experienceId: text("experience_id").notNull().references(() => experiences.id, { onDelete: "cascade" }),
  position: smallint("position").notNull(),
  name: text("name").notNull(),
  detail: text("detail"),
  priceFor2Usd: integer("price_for_2_usd").notNull(),
  extraPersonUsd: integer("extra_person_usd").notNull(),
  // Our cost (cost + margin; null = not known yet, the price above is used)
  costFor2Usd: integer("cost_for_2_usd"),
  costExtraPersonUsd: integer("cost_extra_person_usd"),
  // The price when added to a round trip or car hire, where our driver-guide is already there (Dulan, 2026-12-05): never listed or sold as a day trip.
  onTrip: boolean("on_trip").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(true),
});

/* ---------- Seasons ---------- */

/** Season types (W = Dec–Apr winter, S = Jun–Sep east coast…): which months are great / OK, and why. Months 0–11. */
export const seasonTypes = pgTable("season_types", {
  code: text("code").primaryKey(),
  greatMonths: smallint("great_months").array().notNull(),
  okMonths: smallint("ok_months").array().notNull(),
  okNote: text("ok_note"),
  badNote: text("bad_note"),
});

export const monthNotes = pgTable("month_notes", {
  month: smallint("month").primaryKey(), // 0–11
  note: text("note").notNull(),
});

/* ---------- Trips ---------- */

export const trips = pgTable("trips", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(), // feeling name, e.g. "First Love"
  plainName: text("plain_name"), // search-friendly name shown first, e.g. "1-Week Sri Lanka Tour with Driver-Guide" (Dulan, 2026-12-03)
  plainLine: text("plain_line"), // e.g. "Sigiriya, Kandy, the Ella train, Yala, Galle"
  oldName: text("old_name"),
  nights: smallint("nights").notNull(),
  image: text("image"),
  pickThisIf: text("pick_this_if"),
  lead: text("lead"),
  bestFor: text("best_for"),
  seasonType: text("season_type").references(() => seasonTypes.code),
  bestMonthsText: text("best_months_text"),
  startStops: text("start_stops").array().notNull().default([]),
  whoFor: text("who_for").array().notNull().default([]), // couples, families, friends, solo, slow
  themes: text("themes").array().notNull().default([]), // wild, green, faith, well
  isPick: boolean("is_pick").notNull().default(false),
  isHidden: boolean("is_hidden").notNull().default(false),
  redirectTo: text("redirect_to"), // hidden trips open this trip instead
  listOnlyUnderTheme: text("list_only_under_theme"), // e.g. a trip shown only under "faith"
  treatmentLabel: text("treatment_label"), // e.g. "Ayurveda treatments, 10 days"
  treatmentPerPersonUsd: integer("treatment_per_person_usd"),
  mainFeel: text("main_feel"), // the trip's main feeling, one of the 7 tiles; the first tile picks from these (Dulan, 2026-12-14). null: none
  // When the first tile (or the Honeymooners group) picks this trip: nights, months, rank (Dulan, 2026-12-14; seed/good-for.json, match.ts goodPick)
  goodFor: jsonb("good_for").$type<{ for: string; rank: number; min?: number; max?: number; months?: number[]; noMonth?: boolean; anyNights?: boolean; home?: boolean }[]>().notNull().default([]),
  // What Kotiya and home know about the trip (Dulan, 2026-12-15: lists into data; seed/trip-flags.json). Flags: honeymoon-only, honeymoon-trip,
  // family-named, classic-loop, start-summer, start-main, treatment-optional, ayur-summer-long, fixed-nights, ayur-shortest.
  flags: text("flags").array().notNull().default([]),
  chip: text("chip"), // the "Anything special?" chip this trip is made for (surf, birds, train, ramayana); null: none
  isSample: boolean("is_sample").notNull().default(true),
});

/** A trip may have more than one route (e.g. winter / summer). `variant` "main" is the default. */
export const tripRoutes = pgTable("trip_routes", {
  tripSlug: text("trip_slug").notNull().references(() => trips.slug, { onDelete: "cascade" }),
  variant: text("variant").notNull().default("main"),
  label: text("label"),
  placeIds: text("place_ids").array().notNull(),
  // The months (0–11) this route runs, for a trip with a route per season (Ride the Waves): home and Kotiya use the route of the guest's month (Dulan, 2026-12-12). null = any month.
  months: smallint("months").array(),
  // The trip's main stop, thing or event: its months are never better than this one's (Dulan, 2026-12-31, WP3 Q3; lib/trips/trip-season.ts).
  // "stop:<place>", "thing:<experience>" or "event:<event>"; null = no cap.
  seasonMain: text("season_main"),
}, (t) => [primaryKey({ columns: [t.tripSlug, t.variant] }), check("trip_routes_season_main_check", sql`${t.seasonMain} ~ '^(stop|thing|event):[a-z0-9-]+$'`)]);

export const tripDays = pgTable("trip_days", {
  id: serial("id").primaryKey(),
  tripSlug: text("trip_slug").notNull().references(() => trips.slug, { onDelete: "cascade" }),
  variant: text("variant").notNull().default("main"),
  position: smallint("position").notNull(),
  dayLabel: text("day_label").notNull(), // "Day 1", "Day 4–5"
  placeText: text("place_text").notNull(), // "Airport to Sigiriya"
  title: text("title").notNull(),
  effort: effortEnum("effort").notNull().default("Easy"),
  included: text("included").array().notNull().default([]), // experience ids with tickets included
  addOns: text("add_ons").array().notNull().default([]), // experience ids that can be added
  note: text("note"),
  isSample: boolean("is_sample").notNull().default(true),
}, (t) => [uniqueIndex("trip_day_pos").on(t.tripSlug, t.variant, t.position)]);

export const tripGroups = pgTable("trip_groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  position: smallint("position").notNull(),
  tripSlugs: text("trip_slugs").array().notNull(),
  isMostLoved: boolean("is_most_loved").notNull().default(false),
});

/* ---------- Hotels and prices ---------- */

export const hotels = pgTable("hotels", {
  id: serial("id").primaryKey(),
  placeId: text("place_id").notNull(),
  level: hotelLevelEnum("level").notNull(),
  name: text("name").notNull(),
  isPartnerGuesthouse: boolean("is_partner_guesthouse").notNull().default(false),
  images: text("images").array().notNull().default([]),
  isSample: boolean("is_sample").notNull().default(true),
}, (t) => [uniqueIndex("hotel_place_level").on(t.placeId, t.level)]);

/**
 * Price settings in one place, edited in the admin. Keys are listed in `src/db/price-keys.ts`.
 * Example: "hotel.Simple.per_room_night" = 70, "car.per_7_nights.up_to_2" = 780.
 */
export const priceSettings = pgTable("price_settings", {
  key: text("key").primaryKey(),
  valueUsd: doublePrecision("value_usd").notNull(),
  label: text("label").notNull(),
  isSample: boolean("is_sample").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Vehicles for hire by the day (car, van, large van, 4×4). Never a model name. */
export const vehicles = pgTable("vehicles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  seats: smallint("seats").notNull(),
  bigBags: smallint("big_bags").notNull(),
  image: text("image"),
  dayRateUsd: integer("day_rate_usd"),
  extraKmUsd: doublePrecision("extra_km_usd"),
  // Our cost (cost + margin, decisions.md 2026-12-04; sample until the owner's numbers): per day and per km (fuel and wear).
  costDayUsd: doublePrecision("cost_day_usd"),
  costPerKmUsd: doublePrecision("cost_per_km_usd"),
  line: text("line"),
  onRequest: boolean("on_request").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(true),
});

/** Driver-guides shown on Our crew. Public only with their written OK. */
export const driverGuides = pgTable("driver_guides", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  languages: text("languages").notNull(),
  yearsWithGuests: smallint("years_with_guests"),
  homeArea: text("home_area"),
  line: text("line"),
  photo: text("photo"),
  writtenOk: boolean("written_ok").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(true),
});

/* ---------- Guests, bookings, payments ---------- */

export const bookingKindEnum = pgEnum("booking_kind", ["trip", "day_trip", "car_hire"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending_payment", "deposit_paid", "paid", "cancelled"]);
export const paymentMethodEnum = pgEnum("payment_method", ["payhere", "bank_transfer"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid", "failed", "refunded"]);

export const guests = pgTable("guests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  whatsapp: text("whatsapp"),
  country: text("country"), // where the guest lives (card payments ask for it)
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(), // e.g. MFSL-T4K7QZ
  accessToken: text("access_token"), // secret in the My booking link; the guest can also open it with the ref + their WhatsApp or email
  kind: bookingKindEnum("kind").notNull(),
  guestId: integer("guest_id").notNull().references(() => guests.id),
  tripSlug: text("trip_slug"),
  arrivalDate: text("arrival_date"), // YYYY-MM-DD
  plan: jsonb("plan").notNull(), // the exact choices (people, children's ages, nights, hotels, extras…)
  priceLines: jsonb("price_lines").notNull(), // the lines shown at booking, as agreed
  totalUsd: integer("total_usd").notNull(),
  dueNowUsd: integer("due_now_usd").notNull(),
  // What it costs us at booking time (step 7.7): profit = total − cost. Null when not known (the cost model is off: costs are samples).
  costUsd: integer("cost_usd"),
  costLines: jsonb("cost_lines"), // [{ label, cost }], one per price line
  ownHotels: boolean("own_hotels").notNull().default(false),
  driverGuideWish: text("driver_guide_wish"),
  termsVersion: text("terms_version"),
  status: bookingStatusEnum("status").notNull().default("pending_payment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Visitor's own hotels, one row per stop (own-hotels rule: within ~15 km, else extra km). */
export const bookingOwnHotels = pgTable("booking_own_hotels", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  stopPlaceId: text("stop_place_id").notNull(),
  nights: smallint("nights").notNull(),
  hotelName: text("hotel_name"),
  town: text("town"),
  distanceKm: integer("distance_km"),
  extraUsd: integer("extra_usd"),
  confirmed: boolean("confirmed").notNull().default(false),
});

/**
 * "Anything else you'd like?": a guest asks for something we don't offer yet (Dulan, 2026-12-06).
 * Its own list, so the crew dashboard (later) can show new ones: new → priced (our crew sent a price) → done.
 * A request never changes a booking's price by itself.
 */
export const guestRequests = pgTable("guest_requests", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => bookings.id, { onDelete: "cascade" }), // null later for requests from other places
  source: text("source").notNull().default("booking"),
  text: text("text").notNull(),
  status: text("status").notNull().default("new"),
  priceUsd: integer("price_usd"), // what our crew offered, once priced
  emailed: boolean("emailed").notNull().default(false), // our crew was told by email
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [check("guest_requests_status_check", sql`${t.status} in ('new', 'priced', 'done')`)]);

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id),
  method: paymentMethodEnum("method").notNull(),
  amountUsd: integer("amount_usd").notNull(),
  status: paymentStatusEnum("status").notNull().default("pending"),
  providerRef: text("provider_ref"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * "Send me this plan" (no sign-up). Kept so we send each plan once, can limit sending, and (only with the tick) a crew member may follow up.
 * Unbooked plans are deleted after 12 months (decisions.md: data retention).
 */
export const planRequests = pgTable("plan_requests", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  tripSlug: text("trip_slug"), // null for a Kotiya 2.0 plan: its query names the saved plan (plan=<id>)
  query: text("query").notNull(), // the exact plan, as a link query
  followUp: boolean("follow_up").notNull().default(false), // "a real person may message me" (off by default)
  ipHash: text("ip_hash"), // to limit sending from one place; not the address itself
  sent: boolean("sent").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * A saved price (decisions.md 2026-12-05): a plan sent by "Send me this plan" (later: made by our crew) keeps these lines and total
 * until `expires_at`. Booking the same plan before then pays this price, even if today's price is higher or lower.
 */
export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // random; in the Book link
  source: text("source").notNull(), // "plan_email" (later "crew")
  kind: text("kind").notNull(),
  tripSlug: text("trip_slug"),
  query: text("query").notNull(), // the exact plan; a different plan is not held
  lines: jsonb("lines").notNull(), // [{ label, sub, amount }], words as phrases
  total: integer("total_usd").notNull(),
  dueNow: integer("due_now_usd").notNull(),
  planRequestId: integer("plan_request_id").references(() => planRequests.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/**
 * "Call me back" (mockup callback sheet): a guest asks a crew member to phone them. No sign-up.
 * The crew is told by email; the row is the record if the email can't be sent.
 */
export const callbackRequests = pgTable("callback_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(), // with country code, as typed
  bestTime: text("best_time"), // in the guest's own words, e.g. "weekdays after 6pm, my time"
  ipHash: text("ip_hash"), // to limit asking from one place; not the address itself
  emailed: boolean("emailed").notNull().default(false),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ---------- Relations ---------- */

export const tripsRelations = relations(trips, ({ many }) => ({ days: many(tripDays), routes: many(tripRoutes) }));
export const tripDaysRelations = relations(tripDays, ({ one }) => ({ trip: one(trips, { fields: [tripDays.tripSlug], references: [trips.slug] }) }));
export const tripRoutesRelations = relations(tripRoutes, ({ one }) => ({ trip: one(trips, { fields: [tripRoutes.tripSlug], references: [trips.slug] }) }));
export const experiencesRelations = relations(experiences, ({ many }) => ({ options: many(experienceOptions) }));
export const experienceOptionsRelations = relations(experienceOptions, ({ one }) => ({ experience: one(experiences, { fields: [experienceOptions.experienceId], references: [experiences.id] }) }));
export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  guest: one(guests, { fields: [bookings.guestId], references: [guests.id] }),
  payments: many(payments),
  ownHotels: many(bookingOwnHotels),
}));

/* ---------- Kotiya 2.0 knowledge (plan 2026-12-17, task 2; commercial tables come in Phase 4) ---------- */

/** A region of Sri Lanka that routes are built from (seed/regions.json; builder, to confirm with Dulan). */
export const regions = pgTable("regions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // gateway, culture, hills, wildlife, rainforest or coast
});

/** A group of stops inside a region that suit one short stay. Empty until Phase 2. */
export const clusters = pgTable("clusters", {
  id: text("id").primaryKey(),
  regionId: text("region_id").notNull().references(() => regions.id),
  name: text("name").notNull(),
});

/** How well a stop suits each month: 0 to 100 (month 0 = January), or closed. Samples until checked. */
export const locationMonths = pgTable("location_months", {
  placeId: text("place_id").notNull(),
  month: smallint("month").notNull(),
  score: smallint("score").notNull(),
  closed: boolean("closed").notNull().default(false),
  note: text("note"),
  isSample: boolean("is_sample").notNull().default(true),
}, (t) => [
  primaryKey({ columns: [t.placeId, t.month] }),
  check("location_months_score_check", sql`${t.score} between 0 and 100`),
  check("location_months_month_check", sql`${t.month} between 0 and 11`),
]);

/** The same for a thing to do. */
export const experienceMonths = pgTable("experience_months", {
  experienceId: text("experience_id").notNull(),
  month: smallint("month").notNull(),
  score: smallint("score").notNull(),
  closed: boolean("closed").notNull().default(false),
  note: text("note"),
  isSample: boolean("is_sample").notNull().default(true),
}, (t) => [
  primaryKey({ columns: [t.experienceId, t.month] }),
  check("experience_months_score_check", sql`${t.score} between 0 and 100`),
  check("experience_months_month_check", sql`${t.month} between 0 and 11`),
]);

/** One stage of a route skeleton: a region, whether it is needed, and its nights. */
export type SkeletonStage = { region: string; required: boolean; minNights: number; maxNights: number };

/** A route skeleton: the ordered regions of one kind of trip (feeling name; Dulan approves them in Phase 2). */
export const skeletons = pgTable("skeletons", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  stages: jsonb("stages").$type<SkeletonStage[]>().notNull().default([]),
  directions: text("directions").array().notNull().default([]),
  months: smallint("months").array().notNull().default([]),
  whoFor: text("who_for").array().notNull().default([]),
  status: text("status").notNull().default("draft"),
  plainLine: text("plain_line"),
  nightsMin: smallint("nights_min"),
  nightsMax: smallint("nights_max"),
  isSample: boolean("is_sample").notNull().default(true),
  // A route type for some guests only (N10, Dulan 2027-01-01): a guest whose first tile is `for_tile` ("Beaches as
  // first tile") or asks for a stop in the region `for_region`; a Relaxed guest only by the asked stop ("Not
  // Relaxed unless asked": the east-coast trips have 4-5 long driving days). Both null: for every guest
  forTile: text("for_tile"),
  forRegion: text("for_region"),
});

export const tags = pgTable("tags", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
});

/** How strongly a thing to do fits a tag (shared by the tiles, e.g. Coastal Living). */
export const thingTags = pgTable("thing_tags", {
  thingId: text("thing_id").notNull(),
  tagId: text("tag_id").notNull().references(() => tags.id),
  strength: smallint("strength").notNull().default(1),
}, (t) => [primaryKey({ columns: [t.thingId, t.tagId] })]);

/** The drive from a stop to a thing to do (km, minutes, where it came from, when it was checked). */
export const thingDrives = pgTable("thing_drives", {
  thingId: text("thing_id").notNull(),
  stopId: text("stop_id").notNull(),
  km: integer("km"),
  minutes: integer("minutes"),
  source: text("source"),
  checkedOn: date("checked_on"),
}, (t) => [primaryKey({ columns: [t.thingId, t.stopId] })]);

/**
 * Where one fact of a thing to do came from and when a person checked it (WP2-04; Dulan 2026-12-31). One row per thing
 * and fact; a fact with no row has no source yet (the data check lists them). Rows are written only with a real source,
 * never made up. Kotiya does not read this table: an unknown fact is treated by its own rule (a month score we do not
 * have counts as OK, SOFT.unknownMonth).
 */
export const factSources = pgTable("fact_sources", {
  thingId: text("thing_id").notNull().references(() => experiences.id, { onDelete: "cascade" }),
  fact: text("fact").notNull(),
  source: text("source").notNull(),
  checkedOn: date("checked_on"),
}, (t) => [
  primaryKey({ columns: [t.thingId, t.fact] }),
  check("fact_sources_fact_check", sql`${t.fact} in ('months', 'minutes', 'min_age', 'effort', 'kids')`),
  check("fact_sources_source_check", sql`length(trim(${t.source})) > 0`),
]);

/** A thing to do on the way between two stops, by hand (quick, short or excursion detour). Empty until the crew fills it. */
export const legStops = pgTable("leg_stops", {
  a: text("a").notNull(),
  b: text("b").notNull(),
  thingId: text("thing_id").notNull(),
  band: text("band").notNull(),
  extraMinutes: integer("extra_minutes").notNull(),
  source: text("source"),
  checkedOn: date("checked_on"),
}, (t) => [
  primaryKey({ columns: [t.a, t.b, t.thingId] }),
  check("leg_stops_band_check", sql`${t.band} in ('quick', 'short', 'excursion')`),
]);

/** A festival or event that changes a stop's month (Poson, Vesak...). Unverified drafts until Dulan checks the dates. */
export const events = pgTable("events", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  placeId: text("place_id"), // the stop it happens in; null = island-wide
  months: smallint("months").array().notNull(), // 0–11
  verified: boolean("verified").notNull().default(false),
  source: text("source"),
  isSample: boolean("is_sample").notNull().default(true),
}, (t) => [
  check("events_months_check", sql`${t.months} <@ ARRAY[0,1,2,3,4,5,6,7,8,9,10,11]::smallint[]`),
]);

/** One Itinerary snapshot (ready trip, built trip, quote or booking) with the versions that made it. */
export const itineraries = pgTable("itineraries", {
  id: text("id").primaryKey(),
  snapshot: jsonb("snapshot").notNull(),
  rulesVersion: text("rules_version").notNull(),
  dataVersion: text("data_version").notNull(),
  algoVersion: text("algo_version").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** The rule registry, versioned with history: who changed it, when and why. */
export const ruleVersions = pgTable("rule_versions", {
  version: text("version").primaryKey(),
  rules: jsonb("rules").notNull(),
  reason: text("reason").notNull(),
  by: text("by").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Kotiya 2.0's published knowledge (WP2-01; Dulan 2026-12-29, "Only on Publish"): one row per knowledge version,
 * never changed or deleted (trigger in migration 0070). `data` is the knowledge as JSON text, kept as text (not jsonb)
 * so its key order, and so the planner's order of work, stays exactly as published. `version` is its content hash.
 */
export const knowledgeSnapshots = pgTable("knowledge_snapshots", {
  version: text("version").primaryKey(),
  data: text("data").notNull(),
  format: smallint("format").notNull(), // the shape of the knowledge (KNOWLEDGE_FORMAT in lib/kotiya/knowledge/publish.ts)
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [check("knowledge_snapshots_version_check", sql`${t.version} ~ '^[0-9a-f]{12}$'`)]);

/** Every publish, newest last: the knowledge Kotiya 2.0 plans from is the version of the last row. Never changed. */
export const knowledgePublishes = pgTable("knowledge_publishes", {
  id: serial("id").primaryKey(),
  version: text("version").notNull().references(() => knowledgeSnapshots.version),
  by: text("by").notNull(), // who published (a role or a first name; no contact details)
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Every Kotiya 2.0 answer (switchover S2; Dulan 2026-12-29: every answer saved, unsent and unbooked ones deleted after
 * 30 days). No names, emails or phone numbers: the guest's answers, the result as JSON text (exactly as planned) and
 * the versions it was planned with. `id` is random and goes in the "Your trip" link. `kept_at` is set when the plan is
 * sent or booked: then it is never deleted.
 */
export const kotiyaAnswers = pgTable("kotiya_answers", {
  id: text("id").primaryKey(),
  knowledgeVersion: text("knowledge_version").notNull().references(() => knowledgeSnapshots.version),
  rulesVersion: text("rules_version").notNull(),
  algoVersion: text("algo_version").notNull(),
  answers: jsonb("answers").notNull(),
  result: text("result"), // null while the plan is being made (the row holds its place in the hourly limit)
  ipHash: text("ip_hash"), // to limit planning from one place; not the address itself
  keptAt: timestamp("kept_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("kotiya_answers_id_check", sql`${t.id} ~ '^[a-z0-9]{12}$'`),
  index("kotiya_answers_place_idx").on(t.ipHash, t.createdAt),
  index("kotiya_answers_created_idx").on(t.createdAt),
]);
