# Kotiya 2.0 — Master Development Specification

**MadeForSriLanka | Requirements baseline v1.0 | 17 December 2026**  
**Status:** User-approved requirements consolidated; implementation design proposed; production release not authorised.  
**Source:** Twelve requirements approval stages in the project conversation. Repository implementation and current data have not been re-audited for this document.

## 0. Executive summary and scope

Kotiya 2.0 is a deterministic, controlled modular itinerary generator for Sri Lanka. It builds a holiday from reusable tourism knowledge, flexible route skeletons and dynamically scheduled stays rather than shortening or stretching one of 31 fixed packages. It supports round tours, Coastal Living and specialist holidays, with private driver-guides by default and approved flexible coastal transport. Its outputs are one best validated recommendation and up to two meaningful alternatives, plus a versioned estimate or quotation.

**Architecture:** existing TypeScript/PostgreSQL stack; OpenStreetMap data, OSRM routing, MapLibre presentation; no mandatory AI or Google API dependency. Preserve Kotiya 1.0 and the 31 curated products. No changes to the frozen production engine or repository are authorised by this document. Obtain the repository owner's explicit approval before implementation, migration or release.

**Decision precedence:** Stage 12 decision 14 resolves Stage 11 decisions 18–19: assume availability only for provisional planning; immediate payments may be conditional deposits, not confirmed bookings. Disclose pending confirmation and provide alternative/refund workflows. No unverified service may be represented as confirmed. Actual payments remain disabled until commercial policies, gateway production readiness and owner release approval are established.

**Reading guide:** Part I records all 207 decisions with stable identifiers. Part II translates them into a proposed architecture, data model, algorithm, constraints, operations, testing and roadmap. Approved requirements are normative; suggested implementation details and numeric defaults explicitly identified as proposals require validation.

## Part I — Approved requirements register

### 01 — Business scope (7)

- **R01.01** Construct round tours, Coastal Living and specialist holidays.
- **R01.02** Support 3–35 nights inclusive.
- **R01.03** Default to airport-to-airport journeys, with flexible approved endpoints.
- **R01.04** Private driver-guide by default; flexible coastal stays supported.
- **R01.05** Preserve the existing 31 packages as curated commercial products.
- **R01.06** Present one best holiday and two alternatives, subject to suitability.
- **R01.07** If no suitable holiday can be constructed, offer an achievable alternative and human assistance.

### 02 — Locations (9)

- **R02.01** Organise locations into tourism regions and nearby destination clusters.
- **R02.02** Support multiple roles: accommodation base, excursion, en-route stop and transport point.
- **R02.03** Prefer one accommodation base per cluster.
- **R02.04** Store individual minimum, ideal and maximum recommended stays.
- **R02.05** Permit validated exceptions to recommended maximum stays.
- **R02.06** Rank destinations by interests, popularity, suitability and route convenience.
- **R02.07** Launch with existing locations plus selected verified coastal and hill-country additions.
- **R02.08** New locations become available immediately after adding, subject to the automatic validation and connection requirements subsequently approved in R05.16 and R12.10; no separate manual publishing gate.
- **R02.09** Forward requests for uncatalogued locations to the local crew.

### 03 — Things to do (13)

- **R03.01** Store independent coordinates; discover experiences locally, as excursions and en route.
- **R03.02** Support primary and secondary feeling associations.
- **R03.03** Rank by interests, popularity, quality, convenience and variety.
- **R03.04** Provide curated included experiences and suitable optional extras.
- **R03.05** Treat explicitly requested experiences as mandatory when feasible; explain conflicts otherwise.
- **R03.06** Schedule dynamically using duration, travel time and pace.
- **R03.07** Permit suitable transfer-day detours within validated daily limits.
- **R03.08** Fit added optional activities into free time, offer replacements or explain why they cannot fit.
- **R03.09** Offer available alternatives for seasonal closures and explain changes.
- **R03.10** Protect free time according to pace.
- **R03.11** Publish new experiences immediately after successful automatic validation.
- **R03.12** Forward uncatalogued experience requests to the local crew for verification.
- **R03.13** Preserve selected accommodation routes by default; propose alternatives when needed.

### 04 — Hotels and accommodation (15)

- **R04.01** Support Simple, Boutique and Luxury categories.
- **R04.02** Select hotels after route construction, with accommodation feasibility checks.
- **R04.03** Rank by category, traveller suitability, quality, location and value.
- **R04.04** Support one default category with per-destination upgrades/downgrades.
- **R04.05** Provide one recommended hotel and up to two alternatives per destination.
- **R04.06** Support hotels, resorts, villas, bungalows, guesthouses and homestays.
- **R04.07** Automatically allocate rooms using occupancy, ages and preferences.
- **R04.08** Show accommodation subject to crew confirmation; see R12.14 for conditional deposits.
- **R04.09** For unavailable hotels, find a suitable alternative in the same location or cluster; obtain approval for material changes.
- **R04.10** Accept specific hotel requests subject to availability, feasibility and revised pricing.
- **R04.11** Publish new hotels immediately following automatic validation.
- **R04.12** Maintain seasonal rates, room types, meal plans and date-specific supplements.
- **R04.13** Default to breakfast, with alternative meal plans when available.
- **R04.14** Support whole-property villa pricing and private group capacity.
- **R04.15** Preserve route and nights on hotel-category changes; explain genuine conflicts.

### 05 — Connections (16)

- **R05.01** Use OSRM/OpenStreetMap with verified local corrections.
- **R05.02** Calculate connections automatically and filter by tourism suitability.
- **R05.03** Normal maximum daily driving: six hours.
- **R05.04** Preferred daily driving: relaxed three hours, balanced four, active five.
- **R05.05** Maximum total planned day: ten hours including driving, experiences and breaks.
- **R05.06** Start with a 20% driving allowance, refine using local observations.
- **R05.07** Discover en-route experiences geographically, then check actual detour and schedule feasibility.
- **R05.08** Allow dynamic detours based on experience value and daily time available.
- **R05.09** Strongly penalise backtracking; allow geographically justified exceptions.
- **R05.10** Prefer scenic alternatives when relevant and reasonably efficient.
- **R05.11** Treat rail journeys as both transport and experiences, including luggage and driver coordination.
- **R05.12** Adjust arrival/departure days to flight times, fatigue and airport buffers.
- **R05.13** Allow approved transfer-only coastal periods and local transport with clear prices and support.
- **R05.14** Try an alternative route or overnight stop for excessive connections; otherwise refer to crew.
- **R05.15** Reuse versioned OSRM routing data and refresh as needed.
- **R05.16** Calculate and validate required connections on saving; make eligible records available.

### 06 — Seasonal intelligence (16)

- **R06.01** Maintain individual monthly suitability for destinations and experiences.
- **R06.02** Use 0–100 scores with separate hard restrictions.
- **R06.03** Evaluate seasonal suitability against intended experiences.
- **R06.04** Prefer the coast appropriate to travel dates and interests.
- **R06.05** Evaluate actual dates of every stay and experience across month boundaries.
- **R06.06** Generate provisional itineraries for approximate months and revalidate exact dates.
- **R06.07** Exclude closed or unsafe experiences; suggest alternatives.
- **R06.08** Permit poor-season visits with clear expectations unless safety or operations prevent them.
- **R06.09** Recommend seasonal wildlife opportunities without guaranteeing sightings.
- **R06.10** Maintain shared alternative experience relationships and validate suitability.
- **R06.11** Launch using verified seasonal knowledge; introduce live forecasts later.
- **R06.12** Recommend relevant verified festivals when dates and preferences match.
- **R06.13** Consider seasonal pricing separately while respecting budget.
- **R06.14** Support immediate date-specific admin overrides for closures and disruptions.
- **R06.15** Generate seasonal routes dynamically; retain useful curated seasonal products.
- **R06.16** Show understandable best-time indicators, explanations and warnings.

### 07 — Stay modules (17)

- **R07.01** Dynamically construct stays with expert-approved reference itineraries as benchmarks.
- **R07.02** Use destination-specific minimums with explicitly validated exceptions.
- **R07.03** Adjust ideal stay to interests, pace and available experiences.
- **R07.04** Optimise complete night allocation using duration limits, interests and quality.
- **R07.05** Apply diminishing marginal night value according to destination and traveller.
- **R07.06** Treat relaxation and slow living as valid reasons for additional nights.
- **R07.07** Avoid unnecessary one-night stops; permit justified transit, wildlife and specialist stays.
- **R07.08** Use one shared daily schedule across transfers and adjacent stays.
- **R07.09** Dynamically select suitable local, nearby and en-route experiences.
- **R07.10** Prioritise relevant iconic experiences without forcing them.
- **R07.11** Penalise unnecessary repetition; permit intentional specialist repetition.
- **R07.12** Allow feasible changes to nights with schedule and price revalidation.
- **R07.13** Show validated night redistribution and obtain customer approval.
- **R07.14** Add/remove bases during initial construction; after selection require approval for alternative routes.
- **R07.15** Offer closest feasible duration or another route with explanation when exact duration is impossible.
- **R07.16** Automatically enable new stay modules after required data and feasibility checks.
- **R07.17** Save versioned itinerary snapshots; revalidate before booking/material changes.

### 08 — Route construction (20)

- **R08.01** Use controlled modular generation with flexible route skeletons.
- **R08.02** Store configurable skeletons with required and optional stages.
- **R08.03** Establish approximately 8–12 route families initially.
- **R08.04** Combine compatible stages within validated geographical/duration limits.
- **R08.05** Permit clockwise, anticlockwise and other validated sequences.
- **R08.06** Omit optional stages according to duration and interests.
- **R08.07** Use duration-based preferred base-count ranges adjusted for pace, interests and efficiency.
- **R08.08** Permit single-region holidays when justified by duration, interests and experiences.
- **R08.09** Use bounded graph search, early filtering and configurable candidate limits.
- **R08.10** Evaluate routes, allocations and activity feasibility together through controlled feedback.
- **R08.11** Rank using configurable weighted scoring across approved quality dimensions.
- **R08.12** Produce deterministic results for identical inputs and data versions.
- **R08.13** Reject candidates violating mandatory requirements; explain conflicts if none are feasible.
- **R08.14** Select meaningful high-quality alternatives differing in route or experience balance.
- **R08.15** Show fewer than three recommendations when fewer are suitable.
- **R08.16** Preserve 31 curated products and use them as expert benchmarks.
- **R08.17** Let future recommendations improve with new destinations; preserve saved snapshots.
- **R08.18** Independently validate every generated itinerary.
- **R08.19** At computation limits return best validated candidates found or offer assistance.
- **R08.20** Version algorithms, rules and relevant knowledge data.

### 09 — Traveller intelligence (22)

- **R09.01** Keep feelings as primary discovery method.
- **R09.02** Audit existing feelings and expand towards the proposed eight categories.
- **R09.03** Keep Beaches and Coastal Living separate with overlapping tags.
- **R09.04** Allow up to three ordered feelings.
- **R09.05** Initially retain weights 1.0, 0.6, 0.4.
- **R09.06** Use group type, composition, ages and stated preferences for suitability.
- **R09.07** Apply verified age restrictions and stated capabilities without unsupported assumptions.
- **R09.08** Relaxed, Balanced, Active; Balanced default.
- **R09.09** Collect progressively: discovery, personalisation, booking.
- **R09.10** Initial questions: group type, feelings, duration and approximate dates.
- **R09.11** Allow advanced preferred, mandatory and excluded destinations.
- **R09.12** Treat must-do experiences as mandatory and explain conflicts.
- **R09.13** Budget optional in discovery; flexible or strict in personalisation.
- **R09.14** Use transparent neutral defaults for unspecified preferences.
- **R09.15** Offer surprise-me/balanced discovery for customers without specific interests.
- **R09.16** Enforce verified accessibility and special requirements during planning.
- **R09.17** Preserve route/nights by default on hotel category or group size changes; revalidate capacity, eligibility and price.
- **R09.18** Offer newly optimised holidays when feelings or pace change; retain original selected itinerary.
- **R09.19** Optimise weighted conflicting interests and offer meaningful alternatives.
- **R09.20** Use nationality only for relevant language, entry requirements or explicitly requested services.
- **R09.21** Allow discovery without registration; request necessary contacts on saving/enquiring.
- **R09.22** Allow saved, editable, reusable profiles with appropriate privacy controls.

### 10 — Planning constraints (21)

- **R10.01** Classify hard, conditional and soft rules.
- **R10.02** Central versioned registry with tested implementations.
- **R10.03** No score can override a hard constraint.
- **R10.04** Apply defined priority hierarchy; explain unresolved conflicts.
- **R10.05** Only explicitly defined, validated and recorded conditional exceptions.
- **R10.06** Independently validate every generated itinerary and material modification.
- **R10.07** Attempt bounded repair or another candidate; never present invalid candidate as valid.
- **R10.08** Ordered bounded repairs protect mandatory requirements.
- **R10.09** Never silently relax mandatory requirements; offer explained alternatives requiring acceptance.
- **R10.10** Exclude or mark provisional where critical data remains unverified.
- **R10.11** Transparent conservative defaults for appropriate optional missing data.
- **R10.12** Authorised admin configuration within tested limits.
- **R10.13** Draft, simulate, review and authorise global rule changes before publishing.
- **R10.14** Immediate authorised closure/safety overrides with audit trail.
- **R10.15** Retain rule history, reasons and rollback capability.
- **R10.16** Simple customer explanations and detailed internal diagnostics.
- **R10.17** Preserve snapshots and revalidate before booking/material changes.
- **R10.18** Flag confirmed bookings affected by critical changes for immediate crew coordination.
- **R10.19** Version and test configurable soft weights within approved ranges.
- **R10.20** Explicitly define constraints and test feature interactions before enabling.
- **R10.21** If no fully valid holiday exists, offer validated alternatives or human assistance.

### 11 — Commercial rules (27)

- **R11.01** Separate commercial engine with feasibility feedback to planner.
- **R11.02** Itemised accommodation, transport, experience and operational cost calculation.
- **R11.03** Reusable per-person, room, property, group, vehicle and session pricing models.
- **R11.04** Configurable target gross margins and minimum thresholds.
- **R11.05** Configurable category margins with overall profitability check.
- **R11.06** Configurable risk-based contingency allowances.
- **R11.07** Discounts enforce minimum margins, with authorised exceptions.
- **R11.08** Transport costs reflect actual service days, vehicle requirements, distances and driver expenses.
- **R11.09** Scheduled transfer-only services for approved coastal/single-region holidays with support.
- **R11.10** Allocate vehicles using group size, luggage, comfort and availability.
- **R11.11** Include selected experiences; price optional extras separately.
- **R11.12** Date-specific and seasonal supplier rates with expiry checks.
- **R11.13** Clearly identified estimates or fresh quotations for expired/unavailable rates.
- **R11.14** Supplier ranking by quality, suitability, reliability and value, subject to commercial feasibility.
- **R11.15** Customer sees total, per-person price, inclusions, exclusions and extras.
- **R11.16** Retain original supplier currency; primary international quote USD; other display currencies supported.
- **R11.17** Versioned exchange-rate snapshots with validity and configurable risk allowances.
- **R11.18** Assume service availability at launch **for provisional planning only**, as reconciled by R12.14; not confirmation.
- **R11.19** Allow payment immediately after itinerary generation **as a conditional deposit**, subject to R12.14 and approved terms.
- **R11.20** Configurable deposits, balance deadlines and supplier-specific conditions.
- **R11.21** Revised quotation versions with explained price differences.
- **R11.22** Approved booking/supplier cancellation and refund terms, with authorised review of exceptions.
- **R11.23** Track reservations, payments and overall booking status independently.
- **R11.24** Preserve agreed confirmed booking prices; coordinate necessary changes with authorisation.
- **R11.25** Record actual delivery costs against estimated costs.
- **R11.26** Authorised dashboard settings with validation, versioning and audit history.
- **R11.27** Audit/reuse suitable existing pricing/payment components through adapters and new tests.

### 12 — Testing and quality assurance (24)

- **R12.01** Develop automated tests alongside each component.
- **R12.02** Retain Vitest; introduce fast-check for property-based tests.
- **R12.03** Combine bounded exhaustive, pairwise, property-based and targeted scenarios.
- **R12.04** Test hard constraints with positive, negative, boundary and corrupted cases.
- **R12.05** Establish at least 100 diverse expert scenarios.
- **R12.06** Review with travel experts, driver-guides, target customers and business operators.
- **R12.07** Multidimensional quality scoring: average ≥8/10, no dimension below 6/10.
- **R12.08** Accept different valid itineraries meeting quality criteria, not exact reference matching.
- **R12.09** Compare existing and new engines through tests and expert evaluations before replacement.
- **R12.10** Automatically validate new catalogue entries and run targeted affected-scenario tests.
- **R12.11** Regression-test global rule changes and compare affected recommendations before approval.
- **R12.12** Save reproducible inputs, seeds, versions and failure diagnostics.
- **R12.13** Test cost models, margins, rounding, discounts, currencies and reconciliation.
- **R12.14** Immediate conditional deposits permitted; disclose pending confirmation and provide alternative/refund workflows.
- **R12.15** Sandbox payment tests for duplicates, failures, notifications, refunds and reconciliation.
- **R12.16** Benchmark standard generation target 2 seconds, complex 5 seconds.
- **R12.17** Deterministic candidate limits and separate timeout; return validated candidates only.
- **R12.18** ≥95% exact-match success on benchmark scenarios independently known feasible.
- **R12.19** Start with 1,000 profiles; progressively expand to 100,000 or more in batches.
- **R12.20** Permanent regression tests for meaningful resolved defects.
- **R12.21** Release only after critical constraints, commercial integrity, quality and performance gates pass.
- **R12.22** Feature flags, internal tests, shadow comparison and controlled rollout.
- **R12.23** Disable affected behaviour or roll back for serious failures; investigate and add regression tests.
- **R12.24** Maintain versioned requirements, architecture decisions, rule documentation and test reports.

## Part II — Technical implementation specification (proposed design)

### 13. System architecture and boundaries

Use a modular monolith within the existing Next.js/TypeScript application, with PostgreSQL and existing database access conventions. Audit the actual repository before deciding directories, migrations or dependency versions. Run routing preprocessing and large simulations outside request handlers; production routing should not depend on a public demo endpoint. Keep provider interfaces independent of implementations.

```mermaid
flowchart TD
  UI[Discovery and personalisation] --> P[Profile normalisation]
  P --> G[Bounded route generation]
  K[Versioned tourism knowledge] --> G
  R[Versioned rules] --> G
  O[OSRM adapter and route cache] --> G
  G --> N[Night optimiser]
  N --> S[Shared-day experience scheduler]
  S --> C[Commercial feasibility and pricing]
  C --> V[Independent validator]
  V -->|valid| A[Rank and diversify]
  V -->|repairable| G
  A --> Q[Versioned itinerary and estimate]
  Q --> B[Conditional deposit and reservation workflow]
  ADM[Authorised admin] --> K
  ADM --> R
```

The diagram's feedback edge is bounded, not an unbounded loop. Planner, pricing and validator consume the same immutable input snapshot but use separate implementations of their respective responsibilities. The validator must recompute invariants rather than trust generator flags. The pricing module must not mutate routes. Customer-facing code must not expose private rates, margins, supplier contact information or diagnostics.

Suggested module ownership:

| Module | Responsibility | Key requirements |
|---|---|---|
| knowledge | Typed repositories, data validation, publication, versions | R02–R06, R07.16 |
| profiles | Normalize and validate traveller inputs; privacy | R09 |
| routing | OSRM, directed edges, cached geometry, overrides | R05 |
| planning | Skeletons, candidates, night allocation, day scheduling | R07–R08 |
| validation | Independent hard/conditional checks and explanations | R10 |
| commercial | Hotels, rooms, vehicles, rates, quotation | R04, R11 |
| booking | Reservations, conditional deposits, confirmation, refunds | R11, R12.14–15 |
| governance | Rule versions, flags, publication audit, rollback | R10, R12 |
| test harness | Fixture snapshots, generated profiles, comparative evaluation | R12 |

Suggested boundary contracts (illustrative TypeScript):

```typescript
type ID = string;
type LocalDate = string; // validated YYYY-MM-DD, Asia/Colombo
interface SnapshotRef {
  engineVersion: string; ruleVersion: string; catalogueVersion: string;
  routingVersion: string; pricingVersion: string; asOf: string;
}
interface PlanningRequest {
  profile: TravellerProfile;
  snapshot: SnapshotRef;
  limits: { maxCandidates: number; maxIterations: number; deadlineMs: number };
}
interface RoutingProvider {
  route(from: Coordinates, to: Coordinates): Promise<RouteResult>;
  matrix(origins: Coordinates[], destinations: Coordinates[]): Promise<RouteMatrix>;
}
interface PlanResult {
  status: 'exact' | 'provisional' | 'alternatives' | 'needs-assistance';
  recommendations: ValidatedCandidate[]; // at most three; each has its own status
  conflicts: Conflict[]; searchComplete: boolean; snapshot: SnapshotRef;
}
interface Violation {
  ruleId: string; severity: 'error' | 'warning' | 'info';
  dayIds: ID[]; entityIds: ID[]; reasonCode: string; explanation: string;
}
```

`Coordinates`, `RouteResult`, `RouteMatrix`, `TravellerProfile`, `ValidatedCandidate` and `Conflict` are logical types to implement, not existing code. A candidate must carry validation evidence, unresolved verification items, score breakdown and any differences from the request. Exact-match means all known mandatory requirements are met; an exact-match route can still be provisional commercially. Do not conflate these two axes.

### 14. Logical database design and data collection templates

Use stable IDs, foreign keys, uniqueness constraints, range checks, timestamps, provenance and explicit status fields. Do not copy facts into multiple package records. Existing tables should be mapped or extended before creating duplicates. For versioning, choose immutable revision rows or reproducible snapshots; a simple mutable `updated_at` is insufficient. Store time in integer minutes; money in decimal or integer minor units with currency and explicit rounding. Use local calendar dates for itinerary days and timezone-aware timestamps for payments and audit events.

| Entity | Key fields / data to collect | Relationships and checks |
|---|---|---|
| region, cluster | id, name, geographic bounds or membership, active | region 1:N clusters; cluster may have primary region |
| location | id, name, coordinates, region, cluster, roles[], tags, popularity, suitability, min/ideal/max nights, provenance | valid coordinates, min ≤ ideal ≤ max; overnight role required for stays |
| experience | id, name, meeting/end coordinates, duration, category, priority, quality, min/max ages where verified, mobility, slots, opening hours, booking requirement, weather sensitivity, supplier, repeat policy | multiple interest tags; independent location; optional associated bases; valid time windows |
| experience_interest | experience_id, interest_id, primary/secondary, strength | unique pair; bounded strength |
| experience_alternative | source_id, alternative_id, rationale, restrictions | directed link, no self-link; filter suitability at runtime |
| hotel | id, name, location, coordinates, category, property type, atmosphere, facilities, suitability, accessibility, check-in/out, supplier | eligible base/cluster; source and verification metadata |
| room_type | hotel_id, type, beds, adult/child limits, total occupancy, extra beds, inventory status | nonnegative inventory; age/occupancy policies |
| connection | origin, destination, mode, distance, base duration, geometry ref, route data version, correction, scenic/comfort score, restrictions | directed; no route is not zero distance; source and checked date |
| rail_service | origin/destination stations, service dates, schedule, booking conditions, luggage plan, driver coordination | date-specific feasibility; no guaranteed seats without confirmation |
| seasonal_score | entity_id/type, month, purpose/interest, score, source, verified_at | 12-month coverage or explicit unknown; 0–100; not a closure flag |
| dated_override | entity/type, start/end, restriction, reason, author, source | authoritative precedence; audited; expires explicitly |
| stay_module | base_id, eligibility, duration policy refs, relaxation/repetition policy | references existing experiences, not copies; reference stays separate |
| reference_stay | base, duration, intended profile, dates/season, example schedule, review notes | expert reviewed; benchmark only |
| route_skeleton | id, version, family, ordered stages, allowed directions, composition rules | required/optional stages; stage predicates and counts; valid connections |
| interest | id, display name, aliases, mapping to legacy tags | stable IDs; no forced rename of old products |
| traveller_profile | group composition, ordered interests, duration, date precision, pace, budgets, requirements, endpoint preferences | sensitive details access-controlled; partial vs complete state |
| supplier | id, service types, contacts, quality, reliability, payment/cancellation terms, verification | internal only; contractual source |
| supplier_rate | service/room/vehicle id, price model, amount, currency, effective travel dates, quote expiry, occupancy, meal plan, supplements, tax treatment | explicit rate precedence; no ambiguous overlapping active rates |
| vehicle, driver | capacity, luggage limits, service areas, languages, availability, provider/rate refs | resource availability tracked separately from assumed planning |
| rule_revision | rule ID, type, scope, parameters, exception policy, implementation version, enabled, author/reason | immutable revisions; bounded config; publish audit |
| itinerary_revision | request hash, snapshot refs, status, score, validation evidence, days/stops/services | immutable; prior revisions preserved; exact/alternative flag |
| itinerary_stop/day/event | sequence, base, nights, dates; event start/end, travel legs, participants, source refs | one day schedule across stays; no overlaps; nights reconcile |
| quotation_revision/line | itinerary revision, rate and FX refs, quantities, original and converted amounts, costs, discounts, taxes, validity, totals | immutable accepted quotes; reconcile all amounts |
| reservation | booking_id, supplier/service, dates, hold status/expiry, confirmation ref | status independent of payment |
| booking | accepted quotation, traveller/contact refs, status, terms version, consent records | confirmation only after required conditions |
| payment/refund | booking, gateway transaction/event ID, amount, currency, state, idempotency key | unique external events, ledger reconciliation, no raw card data |
| actual_cost | booking, service, actual amount/currency, evidence, accounting date | compare to original quote baseline |
| audit_event | actor, action, object, revision, timestamp, reason | append-only access-controlled history |

Data entry templates: the table above is the minimum field inventory. Export separate CSVs or admin forms for locations, experiences, hotels/rooms, rates, connections, seasons, suppliers and reference stays during the audit. Require provenance, verification date and explicit unknown values. An unverified field is not false, zero, free or available. For new entries, run schema, references, coordinates, required route availability, rate compatibility and affected scenarios before automatic activation. If routing preprocessing is incomplete, save as pending rather than exposing an unusable accommodation base. Immediate closure overrides must invalidate affected candidate caches and flag bookings.

### 15. Traveller profile and customer UX

Discovery: group type, up to three ordered feelings (or balanced discovery), 3–35 nights, approximate month or undecided. Personalisation: group counts and ages when relevant, pace, hotel level, mixed upgrades, budget amount/currency/basis/strictness, must-do and excluded places, transport, accessibility. Booking: exact dates, essential contact details, room and luggage requirements, flights and supplier-specific requirements. Ask only necessary questions; no compulsory account during discovery. Do not infer ability from age or interests from nationality.

Proposed feeling catalogue to audit against existing IDs: Culture & Heritage; Wildlife; Nature & Scenic Beauty; Beaches; Adventure; Local Life & Food; Wellness & Relaxation; Coastal Living. Retain ordered weights [1.0, 0.6, 0.4]; these are not mandatory night proportions. For multiple experience tags, use a bounded matching function to avoid double counting. Balanced pace default; no invented age, budget or availability. Undecided dates: evaluate representative date scenarios and label assumption, not claim year-round feasibility.

Suggested profile fields: groupType, adults?, childrenAges?, orderedInterestIds[], nights, durationFlexible, datePrecision, arrivalDate?, approximateMonth?, pace, defaultHotelCategory?, perStopOverrides, transportPreference, preferred/required/excludedLocationIds, requiredExperienceIds, budget {amount,currency,basis,strict}, accessibilityRequirements, endpoints, flights?, explicitDefaults[]. Detect contradictory requirements early. A missing critical constraint produces a provisional result or assistance, never a falsely confirmed result.

Customer editing contract: minor hotel/group changes preserve route and nights, recalculate schedules if eligibility or actual hotel travel differs, and reprice; optional activity additions first use free time then offer replacement; structural changes produce a new candidate revision with clear differences and approval. Preserve original selection. Customer-facing explanations must be derived from actual scoring/validation results, not generic marketing claims.

### 16. Route skeleton catalogue and algorithm

Proposed ten families (validate feasibility and legacy coverage before activation): Classic (culture → hills → wildlife → coast); Coastal Living (heritage → surf/lifestyle → slow coast); Nature & Adventure (nature → mountains → adventure → optional coast); Wildlife (parks → culture → parks → optional coast); Cultural Immersion (ancient cities → heritage → hills); Slow Sri Lanka (culture → tea country → relaxation); East Coast Escape (culture → east coast → hills, or approved direction); Wellness/Ayurveda (nature → wellness → relaxation); Romantic (scenic hills → nature → quiet coast); Single Region (one region and local exploration). These are configurable stage predicates, not fixed stops. Define required/optional stages, valid directions, minimum durations, allowed compositions and permitted repeats. Group types modify suitability, not separate algorithms.

Proposed preferred base counts: 3–4N: 1–2; 5–7N: 2–3; 8–10N: 3–4; 11–14N: 4–5; 15–21N: 5–7; 22–28N: 6–8; 29–35N: 7–10. Soft preferences, not rigid bounds. Single-region/coastal/slow stays may use fewer. Exact location-specific limits need expert data.

**Algorithm pipeline**

1. Normalize profile and freeze input versions; identify mandatory, conditional and soft requirements. Reject contradictions or explain missing critical data.
2. Filter eligible locations and experiences using verified hard restrictions, dates (or provisional date assumptions), group needs and possible route roles. Do not use popularity to override eligibility.
3. Select compatible skeletons; expand only permitted stages and directions. Use a directed graph of eligible road/rail links. Precompute or cache OSRM route costs and lower bounds.
4. Generate candidate sequences using bounded beam search (proposed). State includes current location, visited bases/clusters, stages, minimum nights used, required experience coverage, approximate date window, travel cost and score bounds. Prune impossible duration, endpoints or required coverage. Stable tie-break by canonical IDs; retain enough diversity to avoid prematurely eliminating feasible specialist routes.
5. Allocate integer nights jointly across stops. For fixed sequence with additive marginal values, dynamic programming over stop index and remaining nights is appropriate: `DP[i,n] = max_k(DP[i-1,n-k] + value(i,k))` over eligible k. Keep multiple promising allocations; date-dependent availability, mandatory coverage and inter-stop effects require richer states or feedback, not a claim that the simple recurrence solves the full problem.
6. Construct shared calendar-day schedules. Apply check-in/out, transit, opening hours, mandatory slots, actual dates, rest, age and mobility. Reserve capacity for mandatory experiences before optional ones. Use bounded constraint search/repair for scheduling. Treat relaxation as meaningful time, and penalise needless repeats.
7. Discover en-route experiences using geometry and spatial prefilter; calculate actual routed detour `T(A,C)+T(C,B)-T(A,B)`, then visit time and adjusted travel. For multiple stops recompute the complete ordered route; individual detour feasibility is not cumulative feasibility. Reject inaccessible/off-route options. Rail legs coordinate both travellers and vehicle/luggage.
8. Select eligible hotels/rooms, service days and vehicles; check availability status and prices. Feed genuine feasibility conflicts back to planning under explicit candidate limits. Exact budget caps must be satisfied using verified relevant costs, or mark the result provisional with clear uncertainty rather than claim compliance.
9. Independently validate each completed candidate; repair or discard failures. Rank only eligible candidates. Generate meaningful alternatives by comparing destination sequence, nights and experience mix while maintaining minimum quality. Return fewer if needed.
10. Save versioned snapshot and explanation. On timeout, return completed validated results only; set searchComplete=false. No claim of global optimality. Deterministic candidate budgets and tie-breaks ensure reproducibility for completed searches; wall-clock interrupted results may differ, and must be labelled as such.

Suggested normalised score dimensions and initial weights (experimental, not frozen business policy): interest match 35%, season 20%, efficiency 15%, stay quality 10%, diversity 10%, pace 5%, commercial value 5%. Document each normalisation and avoid duplicate penalties; do not reward supplier commissions over guest fit. Define meaningful-alternative threshold using weighted route/experience differences; tune against expert benchmarks. Compare beam results to exhaustive small fixtures to measure optimality gap and coverage.

### 17. Master rule catalogue and validation

Rule priority: safety/legal restrictions → physical/operational feasibility → mandatory customer requirements → business/conditional policies → customer preferences → general optimisation. All applicable hard rules must pass simultaneously; priority is for explaining conflicts and proposing alternatives, never silently overriding hard rules.

| ID | Class | Requirement / acceptance assertion |
|---|---|---|
| H01 | Hard | Exact match nights = requested nights, 3–35; stop sum and calendar nights reconcile. |
| H02 | Hard | Each overnight has eligible base; no double-counted nights. |
| H03 | Hard | All links, endpoint transfers and selected modes feasible. |
| H04 | Hard | Normal adjusted daily driving ≤360 minutes, including all activity-related driving. |
| H05 | Hard | Planned day ≤600 minutes including travel, experiences and breaks. |
| H06 | Hard | Events do not overlap; actual calendar days shared across adjacent stays. |
| H07 | Hard | Closed, unsafe or prohibited experiences excluded; date overrides respected. |
| H08 | Hard | Verified age and capability requirements met. |
| H09 | Hard | Rooms and vehicle seats/luggage meet group needs. |
| H10 | Hard | Mandatory accessibility requirements verified, otherwise provisional/excluded as appropriate. |
| H11 | Hard | Excluded destinations absent; required destinations present in exact matches. |
| H12 | Hard | Required experiences included in exact matches. |
| H13 | Hard | Verified strict budget respected; uncertain costs explicitly provisional. |
| H14 | Hard | Known flight windows, airport buffers and arrival/departure requirements met. |
| H15 | Hard | Verified slots, opening hours and service dates satisfied. |
| H16 | Hard | Confirmed transport arrangements operationally feasible. |
| H17 | Hard | No unverified availability represented as confirmed. |
| H18 | Hard | Payment/reservation/confirmation integrity; no double charge or unsupported confirmed booking. |
| C01 | Conditional | Destination minimum stay; justified transit/specialist exception recorded. |
| C02 | Conditional | Recommended maximum; longer stays justified and validated. |
| C03 | Conditional | One-night stops only when justified. |
| C04 | Conditional | Prefer one base per cluster; allow material benefit. |
| C05 | Conditional | Backtracking or reverse direction only when justified and feasible. |
| C06 | Conditional | Hotel substitutions within location/cluster; material changes require consent. |
| C07 | Conditional | Transfer-only/local transport limited to approved arrangements and support. |
| C08 | Conditional | Repetition permitted when intentional for specialist interests. |
| C09 | Conditional | Minimum-margin exception requires authorisation and audit. |
| S01 | Soft | Preferred adjusted drive: relaxed 180, balanced 240, active 300 minutes. |
| S02 | Soft | Interest-weighted destination and experience match. |
| S03 | Soft | Seasonal suitability by purpose and date. |
| S04 | Soft | Efficient geography, scenic value, fewer unnecessary hotel changes. |
| S05 | Soft | Suitable free time, diminishing night value, meaningful diversity. |
| S06 | Soft | Relevant iconic experiences, quality, convenience and value. |

Start road estimate allowance at 20%, using ceiling to whole minute; verified route-specific corrections must define whether they replace the raw estimate or the allowance, preventing double counting. Example: raw 300 min × 1.2 = 360 passes driving boundary; 301 × 1.2 rounded up = 362 fails. These thresholds are planning rules, not a declaration of statutory driving limits. The 10-hour daily budget must include rest/meals, transfers and other scheduled commitments. No automated bypass of safety limits. Exceptional manually arranged journeys require separate explicit policy and review; not part of normal generator output.

Validator result distinguishes hard failure, permitted exception, preference penalty, unresolved verification. Record rule IDs, affected days/services, evidence and version. A provisional itinerary must still satisfy all known hard constraints and cannot claim confirmed feasibility where required information is unknown. Validation must inspect actual scheduled events and recalculate times, not trust generated summary totals. Customer alternatives may differ from requested duration or must-dos only if differences are explicitly identified and accepted; they still satisfy safety and operational limits.

Rule registry: typed parameters, tested safe ranges, implementation version, scope, status, exception policy ID, audit metadata. Global edits draft → simulation → comparative report → authorised approval → atomic activation; emergency dated restrictions immediate with audit. Rollback must retain current safety overrides and never restore obsolete closure data merely by reverting engine rules.

### 18. Routing and seasonal data operations

OSRM provides road estimates and geometry from a versioned OSM extract and profile. Use own hosted or contracted production routing infrastructure; no reliance on public demo server. Matrix cache key includes coordinate revisions, mode, graph/profile version and correction version; directed times may differ. Record `unreachable` explicitly. Start with selected bases and incremental connections; do not assume all-pairs matrices scale indefinitely. Spatial prefilter may use PostGIS if available or another indexed coordinate approach. MapLibre renders OSM-derived tiles; use appropriate licensed tile hosting, attribution and OSM data licence compliance. Google APIs are deferred; provider adapter permits future replacement. No current cost guarantee is made.

Monthly scores are per destination/experience and purpose; separate restrictions and temporary overrides. Compute each night's and event's local date; check the precise date window for operating hours and rates. Historical climate is not a live weather forecast. Use verified sources and record last checked date. Poor season may be permitted with honest expectations; safety closures are non-overridable. Never guarantee wildlife sightings. Festivals require actual dated verification. When travel month is approximate, identify provisional assumptions and revalidate exact dates before confirmation.

### 19. Commercial specification and booking state machine

Pricing inputs are versioned per service, original currency, quantity, date and rate model. Calculate actual room nights by rate dates, whole-property costs, meals/supplements, per-person/adult/child admissions, group/session prices, vehicle service days/distance, driver costs including repositioning, fuel/tolls, operational costs, risk contingency, taxes and payment costs as applicable. Do not multiply generic daily averages for final quotes. Validate supplier rates and pricing precedence; expired/unknown rates produce estimates or fresh quotation requests.

For positive target gross margin m < 1, indicative selling price = eligible delivery cost / (1 − m). If costs are 2,000 and target margin 25%, selling price is 2,666.67 before applicable tax treatment/rounding. Distinguish markup from margin. Category margins and discounts must reconcile to an overall floor; compute margin on the defined net revenue basis with consistent tax treatment. Gross contribution is not net profit. Use fixed-point decimal, explicit FX snapshot and rounding policy. Show total and per-person price, currency payable vs indicative display, inclusions/exclusions, optional extras, validity and pending items. Do not expose internal costs/margins. Accepted quotes are immutable; changes create a revised quote and approval record.

**Availability/payment reconciliation (normative R12.14):** assume availability only for planning. Immediate conditional deposit requires customer acceptance of disclosed pending confirmation, price/terms version, amount and alternative/refund conditions. If no suitable supplier is available, offer customer-approved substitution/revised quote or refund under approved terms. Never charge additional amounts without consent. If the business cannot deliver the agreed holiday and no acceptable alternative exists, design for prompt refund of the conditional deposit; final terms need owner/legal review. No invented cancellation fees or deposit percentages.

| Domain | Proposed states and transitions |
|---|---|
| Itinerary | draft → provisional/validated → selected → revised (new revision) |
| Quote | estimate → offered → accepted/expired/declined; revision is separate |
| Reservation | assumed → requested → held/confirmed/unavailable → cancelled/completed |
| Payment | initiated → pending → verified paid/failed; paid → partially refunded/refunded; reconcile disputed/unknown states |
| Booking | enquiry → conditional pending confirmation → confirmed → in service → completed; cancellation/refund paths explicit |

Confirm booking only when required reservations, customer acceptance and payment conditions are satisfied. Payment success alone cannot confirm it. Validate authenticated gateway notifications server-side, ensure transaction amount/currency/quote identity match, use unique event and idempotency keys, database transactions and reconciliation jobs. Test retries, out-of-order events, lost responses and refund retries; no card data storage. Keep PayHere or other gateway behind an adapter after audit; sandbox only until approved. Record actual delivery costs and report gross contribution variance. Apply role-based access to rates, margins, payment controls and refund authorisation.

### 20. APIs, security, observability and non-functional requirements

Proposed application operations (names illustrative): `plan`, `getItinerary`, `proposeEdit`, `acceptRevision`, `estimateQuote`, `requestBooking`, `initiateConditionalDeposit`, `handleVerifiedPaymentEvent`, `confirmReservation`, `confirmBooking`, `requestRefund`, `publishCatalogueRevision`, `simulateRuleChange`, `approveRuleRevision`, `applyDatedOverride`. All writes must validate identity/authorisation, current revision and idempotency where applicable. Never accept client-supplied final prices or validation flags as authoritative. Customer sessions may be anonymous at discovery, but saved profiles and booking records require controlled access and consent. Collect only necessary ages/accessibility details, limit retention and logs, provide profile edit/delete controls and avoid sensitive raw inputs in diagnostics. Establish applicable privacy, travel, tax and consumer requirements before release; this document is not a compliance review.

Measure generation latency (standard/complex buckets defined before benchmark), candidate counts, validation failure reasons, exact-match coverage, provisional rates, timeout rates, cost/margin discrepancies and supplier confirmation failures. Record version and reproducible input hash, not unnecessary personally identifying details. Rate limit public planner and payment endpoints. Separate feature flags for v2 planning, commercial estimates and actual checkout. Shadow mode must not trigger payments, bookings or supplier side effects. Protect secrets, backups, migration recovery and audit access. Use stable IDs, indexes and transactions; benchmark rather than assume database scalability.

### 21. Master testing and acceptance plan

Develop tests with each component using existing Vitest infrastructure and proposed fast-check dependency. Freeze fixture data, dates, rule versions and routing matrices for reproducibility. Existing Kotiya remains benchmark; verify current baseline before claiming parity or test success. No fresh repository tests have been executed for this specification.

| Test suite | Minimum coverage / example |
|---|---|
| Unit/data | coordinates, stay bounds, season coverage, slot windows, room capacity, rate precedence, FX rounding, eligibility |
| Integration | shared day schedule; route→night allocation→activity feedback; hotel changes preserve route; pricing adapter and overrides |
| Validator | positive, negative, boundaries and deliberately corrupted itineraries for every hard rule; valid exceptions with evidence |
| Property-based | generated profiles, exact night sums, no overlap, deterministic complete search, feasible links, closed exclusions, mandatory protection; assert useful output on known feasible fixtures |
| Pairwise | group, ordered feelings, months, durations, pace, hotel levels, transport, selected advanced inputs; targeted higher-order interactions |
| Exhaustive small fixtures | enumerate route/night combinations, compare bounded search quality and recall; verify allocator and room assignment |
| Regression | every meaningful fixed defect; old engine unchanged; new-data targeted impact; compare rule revisions |
| End-to-end | anonymous discovery→edit→quote→conditional deposit→reservation→confirmation; supplier unavailable/refund path |
| Payment sandbox | duplicate submission/events, invalid signatures, currency mismatch, timeout, reconciliation, partial/full refunds, idempotent retries |
| Performance/stress | warm/cold cache, standard/complex profiles, catalogue growth, concurrency, timeout and no invalid partial result |
| Expert/operational | blinded comparisons, driver timings, actual supplier feasibility, guest desirability, profitability |

Boundary cases: 3/35 nights and invalid 2/36; 360 vs 361 adjusted drive, 600 vs 601 planned minutes; month/year rollover, leap day, approximate/unknown dates; age exactly at restrictions; hotel full, unknown, expired rates; one-night exception; inaccessible hotel; mandatory/excluded conflict; multiple cumulative detours; train with missed connection; airport timing; zero/one/three valid alternatives; no feasible route; rule rollback while closure active; old itinerary revalidation; payment received while quote expires; concurrent reservations/refund events. Include metamorphic checks: changing only hotel level preserves route/nights unless explicit conflict; adding a closure never causes closed attraction inclusion; adding irrelevant data should not alter mandatory feasibility; identical immutable inputs and completed deterministic search yield identical ranking. Catalogue expansion may legitimately improve recommendations, not necessarily preserve exact output.

Expert scenario allocation (proposed 100): first-time 15, Coastal Living 15, families 10, couples/honeymooners 10, wildlife 10, adventure 10, slow/mature 10, wellness 5, budget-sensitive 5, complex/conflicting 10. Cover both coasts, all months, short/long trips, accessibility, different group sizes and feasible/infeasible requests. For each fixture store profile, independently established feasibility, mandatory assertions, acceptable route families, forbidden failures, reviewer rubric and known feasible witness where applicable. Do not require identical routes to reference products.

Quality rubric: score 0–10 each for interest alignment, geography, season, comfort, experience quality, pace, accommodation fit and desirability; average ≥8 and no dimension <6. Review by travel expert, driver-guide, target customer and operator. Agree sampling and aggregation before evaluation; do not hide individual critical failures behind averages. Compare both engines blind where equivalent inputs exist; document wins, losses and unresolved issues. Commercial and safety checks separate from subjective ratings.

Release gates:

| Gate | Requirement |
|---|---|
| Critical correctness | Zero known hard-constraint or commercial integrity failures across acceptance suite; every returned candidate validated |
| Usefulness | ≥95% exact-match success on independently known feasible benchmark profiles; denominator fixed in advance; provisional/unverified results reported separately |
| Quality | ≥8/10 average and no dimension below 6/10 under approved review rubric |
| Performance | Standard p95 ≤2 seconds (cached routing); proposed complex p95 ≤5 seconds; define workload, hardware and concurrency before measuring |
| Regression | Existing frozen engine unchanged unless owner authorises; comparative results and defects reviewed |
| Payments | Sandbox reconciliation and failure cases pass; approved actual policies, gateway and release approval before live charges |
| Operations | Verified catalogue, supplier readiness, support, closure handling and rollback exercise |
| Governance | Versioned test reports, data/rule versions, explicit release approval |

Coverage proposal: ≥90% core rule branch coverage plus explicit test cases for every hard constraint; coverage alone is not a quality guarantee. Start 1,000 generated profiles, grow to 10,000 then 100,000+ in bounded batches; optional larger stress runs as resources justify. Record seeds and minimized counterexamples. Run targeted tests for data saves, unit/integration on pull requests, larger scheduled regression batches, release acceptance and deployment smoke tests. No claim of perfection from passing tests.

### 22. Implementation roadmap and acceptance checkpoints

| Phase | Deliverable | Exit criterion |
|---|---|---|
| 0 Audit | Inventory current DB, code, frozen rules, tests, existing routes, product pages, pricing/payment, design and data licences | Owner-approved reuse/migration map; baseline tests and known gaps documented |
| 1 Knowledge | Typed data contracts, versioned catalogue, validation, OSRM adapter and fixtures | Selected verified bases, experiences and connections usable; invalid data rejected |
| 2 Prototype | Approximately 8 bases and 3 representative skeletons; profile normalization and bounded route search | Generates exact feasible night allocations on small benchmark fixtures |
| 3 Validator | Independent constraints, shared-day schedules, exceptions and diagnostics | Positive/negative/boundary tests for all applicable critical rules |
| 4 Optimisation | Dynamic scheduling, detours, scores, alternative selection, edits | Expert-reviewed prototype, small exhaustive comparison and reproducible results |
| 5 Commercial | Hotels/rooms, transport, rates, pricing, immutable quotes; booking/payment sandbox | Reconciliation, capacity, availability and conditional deposit flows pass |
| 6 Expansion | Approved launch catalogue and 8–12 skeletons, admin publication and overrides | New records propagate safely; seasonal and specialist coverage verified |
| 7 Acceptance | 100 expert scenarios, simulation batches, comparative tests, performance/security checks | All release gates pass; owner signs off |
| 8 Rollout | Feature flags, internal beta, shadow runs, controlled public traffic, monitoring | Operational acceptance and tested rollback; live checkout separately approved |

Testing runs throughout. No date or resource estimate is committed without repository audit, team capacity and data readiness. Avoid rewriting existing working modules merely for architectural consistency. Never migrate the frozen engine in place before approval. Use non-destructive migrations, backups and reversible release controls. Preserve 31 commercial URLs/products and saved customer snapshots; map old and new outputs through adapters. Keep Google integration deferred.

### 23. Open decisions and data dependencies

The 207 requirements establish direction, not the actual travel catalogue or commercial numbers. These items remain necessary before implementation or production confirmation:

| Owner / role (proposed) | Outstanding information |
|---|---|
| Business owner | Written authorisation to implement, product launch scope, approved endpoints/transport, margin target/floor/category policies, discounts, contingency, payment and refund terms, live checkout approval |
| Travel expert / local crew | Verified launch bases/clusters, min/ideal/max stays and exceptions, reference stays, activity coordinates/durations/slots/restrictions, seasonal scores and dated closures, actual suitable connections and airport buffers |
| Driver-guide / operations | Route corrections, road comfort, scenic alternatives, travel/rest allowances, train/luggage logistics, fleet capacity, driver and repositioning costs, flexible coastal support |
| Supplier manager | Hotel/room data, verified accessibility, rate calendars, meal policies, inventories, experience/admission rates, contractual validity and cancellation terms |
| Engineering | Existing schema and test audit, exact API/data contracts, routing host/OSM extract, cache strategy, candidate/iteration limits, weight calibration, test fixtures, deployment/security/rollback design |
| Finance / legal review | Taxes, fees, currency and rounding policy, contractual/consumer/privacy obligations, conditional deposit/refund disclosure, actual accounting definition of gross margin |

Suggested prototype bases (not approved catalogue): Negombo, Sigiriya, Kandy, Ella, Haputale, Udawalawe, Ahangama, Hiriketiya. Suggested three skeletons: classic, coastal, slow/nature. Audit actual geographic connections and consider alternative bases before choosing. Proposed score weights, location durations, rate examples, route families and technical module names are design hypotheses; do not seed unverified numbers as facts. Actual current data and repository compatibility were not examined in this consolidation.

### 24. Developer handover checklist

- [ ] Read this specification and current repository guidance; confirm owner permission and frozen boundaries.
- [ ] Map each requirement ID to implementation issue(s), tests and acceptance evidence; maintain traceability matrix in version control after authorisation.
- [ ] Record architecture decisions and disagreements before implementation; do not reinterpret approved business requirements silently.
- [ ] Audit current implementation and reuse data/services; baseline test results documented.
- [ ] Establish verified data collection templates, fixture snapshots and rule registry.
- [ ] Build vertical prototype with independent validation before expanding catalogue.
- [ ] Validate commercial flows in sandbox; confirm policies and approvals before live payment.
- [ ] Complete comparative quality, simulation and release gates; prepare rollback.

**End of specification — 207 approved decision IDs across 12 stages.**