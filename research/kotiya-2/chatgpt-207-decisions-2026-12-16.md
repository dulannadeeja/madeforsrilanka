# Kotiya 2.0: the 207 approved decisions from the ChatGPT requirements chat (2026-12-16)

Source: a ChatGPT chat Dulan shared on 2026-12-17 (12 stages; Dulan's own "My approved … decisions" messages, copied word for word). ChatGPT's consolidated specification file was a download inside ChatGPT and could not be read. These are inputs: `decisions.md` records what is decided for this project.
Total: 207 decisions.


## S01 · business scope decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S01-01 | What types of holidays should Kotiya construct? | Round tours + Coastal Living + specialist holidays |
| S01-02 | What holiday durations should we support? | 3–35 nights (existing range) |
| S01-03 | Where should holidays start and finish? | Airport to airport by default, with flexible alternatives |
| S01-04 | How should transport work? | Private driver-guide by default, flexible coastal stays |
| S01-05 | What happens to our existing 31 packages? | Keep them as curated products |
| S01-06 | How many recommendations should Kotiya provide? | One best holiday and two alternatives |
| S01-07 | What if Kotiya cannot construct a suitable holiday? | Offer an achievable alternative and human assistance |

## S02 · Stage 02 — Location decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S02-01 | How should we organise locations? | Tourism regions + nearby destination clusters |
| S02-02 | What roles can a location have? | Multiple roles: accommodation, excursion, en-route and transport |
| S02-03 | How should Kotiya manage nearby destinations? | Prefer one accommodation base per cluster |
| S02-04 | How should location stay limits work? | Individual minimum, ideal and maximum stays |
| S02-05 | Should maximum stays be strict? | Recommended maximum, with validated exceptions |
| S02-06 | How should Kotiya prioritise locations? | Interests, popularity, suitability and route convenience |
| S02-07 | Which locations should be available at launch? | Existing locations + selected verified coastal and hill-country additions |
| S02-08 | How should new locations be published? | Immediately available after adding |
| S02-09 | Can customers request a location not in our database? | Yes, submit it as a special request for our local crew |

## S03 · Stage 03 — Things to do decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S03-01 | How should experiences be connected to locations? | Independent coordinates with automatic local, excursion and en-route discovery |
| S03-02 | Can an experience match multiple feelings? | Multiple feelings with primary and secondary importance |
| S03-03 | How should Kotiya prioritise experiences? | Interests, popularity, quality, convenience and variety |
| S03-04 | How should experiences be included in generated holidays? | Curated included experiences plus suitable optional extras |
| S03-05 | How should explicitly requested experiences be handled? | Treat them as mandatory when feasible, otherwise explain the conflict |
| S03-06 | How many experiences should we schedule per day? | Dynamic scheduling based on duration, travel time and customer pace |
| S03-07 | How should we manage transfer-day experiences? | Allow suitable detours within validated daily travel limits |
| S03-08 | What should happen when customers add an optional activity? | Fit it into free time, offer a suitable replacement or explain why it cannot fit |
| S03-09 | How should seasonal closures be handled? | Offer relevant available alternatives and explain the change |
| S03-10 | Should free time be deliberately scheduled? | Automatically protect free time according to traveller pace |
| S03-11 | How should new experiences become available? | Immediately after saving, with automatic data validation |
| S03-12 | What if a customer requests an experience outside our database? | Forward it to our local crew for verification |
| S03-13 | Should adding an experience ever change the accommodation route? | Keep the route by default; offer an alternative itinerary if necessary |

## S04 · Stage 04 — Hotel decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S04-01 | Which accommodation categories should we support? | Simple, Boutique and Luxury |
| S04-02 | When should hotels be selected? | After constructing the route, with accommodation feasibility checks |
| S04-03 | How should hotels be ranked? | Category, traveller suitability, quality, location and value |
| S04-04 | Can customers mix accommodation categories? | One default category with individual destination upgrades or downgrades |
| S04-05 | How many hotel options should customers receive at each destination? | One recommended hotel and up to two alternatives |
| S04-06 | What accommodation types should we support? | Hotels, resorts, villas, bungalows, guesthouses and homestays |
| S04-07 | How should rooms be allocated? | Automatically calculate suitable rooms using occupancy, ages and preferences |
| S04-08 | How should hotel availability work initially? | Show accommodation subject to confirmation by our crew |
| S04-09 | What if a recommended hotel is unavailable? | Find a suitable alternative in the same location or nearby cluster, with customer approval for material changes |
| S04-10 | Can customers request a specific hotel? | Yes, subject to availability, route feasibility and revised pricing |
| S04-11 | How should new hotels enter the catalogue? | Immediately after saving, with automatic data validation |
| S04-12 | How should hotel rates be managed? | Seasonal rates, room types, meal plans and date-specific supplements |
| S04-13 | How should meals be handled? | Breakfast by default, with other meal plans where available |
| S04-14 | Should Kotiya support exclusive villa bookings? | Yes, support whole-property pricing and private group capacity |
| S04-15 | Should changing hotel category change the route? | Preserve the route and nights; explain any genuine accommodation conflicts |

## S05 · Stage 05 — Connection decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S05-01 | Which technology should calculate road connections? | OSRM + OpenStreetMap, with our own verified corrections |
| S05-02 | How should locations become connected? | Automatically calculate connections, then filter them using tourism suitability rules |
| S05-03 | What should the normal maximum daily driving time be? | 6 hours |
| S05-04 | Should driving preferences depend on traveller pace? | Relaxed 3h, balanced 4h, active 5h preferred limits |
| S05-05 | What should the maximum total planned day be? | 10 hours, including driving, activities and breaks |
| S05-06 | How should we adjust OSRM driving estimates? | Start with a 20% allowance, then refine using local observations |
| S05-07 | How should Kotiya choose en-route experiences? | Automatic geographical discovery, followed by actual detour and schedule checks |
| S05-08 | How much detour should be allowed? | Dynamic allowance based on experience value and available daily time |
| S05-09 | How should unnecessary backtracking be handled? | Strongly penalised, with geographically justified exceptions |
| S05-10 | How should scenic routes be considered? | Prefer scenic alternatives when relevant and reasonably efficient |
| S05-11 | How should train journeys be handled? | Treat trains as both transport connections and experiences, including luggage and driver coordination |
| S05-12 | How should airport arrival and departure days work? | Adjust according to flight times, fatigue and required airport buffers |
| S05-13 | How should flexible coastal transport work? | Allow approved transfer-only periods and local transport, with clear pricing and support arrangements |
| S05-14 | What happens if a connection exceeds safe planning limits? | Try an alternative route or overnight stop; otherwise refer to the local crew |
| S05-15 | How should we maintain routing data? | Reuse versioned OSRM route data and refresh it when needed |
| S05-16 | How should new locations and connections enter the engine? | Calculate automatically on saving, validate required connections and make eligible records available |

## S06 · Stage 06 — Seasonal Intelligence decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S06-01 | How should we define seasons? | Individual monthly suitability for each destination and experience |
| S06-02 | How should seasonal suitability be represented? | 0–100 suitability scores, with separate hard restrictions |
| S06-03 | Should seasonal intelligence depend on customer interests? | Evaluate seasonal suitability according to the intended experiences |
| S06-04 | How should coastal seasons influence route construction? | Prefer the coast most suitable for the dates and interests |
| S06-05 | How should holidays spanning multiple months be evaluated? | Evaluate each stay and experience on its actual planned dates |
| S06-06 | What if the customer only knows their approximate travel month? | Generate a provisional itinerary and revalidate when dates are confirmed |
| S06-07 | How should closed or unsafe experiences be handled? | Exclude them and suggest suitable alternatives |
| S06-08 | What if a customer wants to visit a destination during its poor season? | Allow suitable visits with clear expectations, unless safety or operational restrictions prevent them |
| S06-09 | How should seasonal wildlife experiences be marketed? | Recommend based on seasonal viewing opportunities without guaranteeing sightings |
| S06-10 | How should Kotiya handle seasonal activity alternatives? | Maintain shared alternative experience relationships and check their suitability |
| S06-11 | How should weather intelligence work initially? | Use verified seasonal knowledge, with live forecasts introduced later |
| S06-12 | Should seasonal festivals influence recommendations? | Recommend relevant verified events when dates and preferences match |
| S06-13 | How should commercial seasons affect planning? | Consider seasonal pricing separately while respecting customer budget |
| S06-14 | How should temporary closures and disruptions be managed? | Allow immediate date-specific overrides through the admin dashboard |
| S06-15 | Should we continue maintaining separate summer and winter packages? | Generate seasonal routes dynamically; preserve curated seasonal products where useful |
| S06-16 | How should customers see seasonal information? | Show simple best-time indicators, explanations and relevant warnings |

## S07 · Stage 07 — Stay Module decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S07-01 | How should stay modules be constructed? | Dynamic stay construction with expert-approved reference itineraries |
| S07-02 | How should minimum stays work? | Destination-specific minimums with explicitly validated exceptions |
| S07-03 | Should ideal stay duration depend on customer interests? | Adjust the ideal duration according to interests, pace and available experiences |
| S07-04 | How should nights be distributed across destinations? | Optimise the complete allocation using duration limits, interests and itinerary quality |
| S07-05 | How should additional nights be valued? | Use diminishing marginal value based on the destination and traveller |
| S07-06 | Should relaxation count as a reason to allocate extra nights? | Yes, relaxation and slow living are valid travel experiences |
| S07-07 | How should one-night accommodation stops be handled? | Avoid unnecessary one-night stops; allow justified transit, wildlife and specialist stays |
| S07-08 | Should arrival and departure days share time with adjacent stays? | Use one shared daily schedule across transfers and adjacent stays |
| S07-09 | How should activities inside a stay be selected? | Select dynamically from suitable local, nearby and en-route experiences |
| S07-10 | How should iconic experiences be handled within a stay? | Prioritise relevant iconic experiences when feasible, without forcing them |
| S07-11 | How should Kotiya handle repetitive experiences? | Penalise unnecessary repetition but allow intentional specialist activities |
| S07-12 | Can customers change the nights at individual destinations? | Yes, within feasible limits, with automatic schedule and price revalidation |
| S07-13 | What if increasing one stay requires reducing another? | Present a validated redistribution and obtain customer approval |
| S07-14 | Can Kotiya add or remove accommodation bases to match the duration? | Yes during initial construction; after selection, offer changes as an alternative requiring approval |
| S07-15 | What if the requested duration cannot be achieved? | Offer the closest feasible duration or a different route, with a clear explanation |
| S07-16 | How should new stay modules become available? | Make them available automatically after required data and feasibility validation |
| S07-17 | Should generated stays be saved with their original data and rule versions? | Save a versioned itinerary snapshot; revalidate before booking or material changes |

## S08 · Stage 08 — Route Construction decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S08-01 | Which route construction architecture should we use? | Controlled modular generation using flexible route skeletons |
| S08-02 | How should route skeletons be defined? | Store configurable route skeletons with required and optional stages |
| S08-03 | How many route families should we establish initially? | Approximately 8–12 route families |
| S08-04 | Can Kotiya combine compatible route skeletons? | Combine compatible stages within validated geographical and duration limits |
| S08-05 | Can routes operate in different geographical directions? | Allow clockwise, anticlockwise and other validated sequences |
| S08-06 | Should every skeleton stage be included? | Allow optional stages to be omitted according to duration and interests |
| S08-07 | How should the number of accommodation bases be controlled? | Duration-based preferred ranges adjusted for interests, pace and travel efficiency |
| S08-08 | Can customers spend their entire holiday in one region? | Yes, when duration, interests and available experiences justify it |
| S08-09 | How should the engine search for routes? | Use bounded graph search with early filtering and configurable candidate limits |
| S08-10 | How should nights and activities influence route selection? | Evaluate routes, night allocations and activity feasibility together through controlled feedback |
| S08-11 | How should itinerary ranking work? | Configurable weighted scoring across interests, seasons, travel efficiency, stay quality and other approved factors |
| S08-12 | Should the same input generate consistent results? | Produce deterministic results for identical inputs and data versions |
| S08-13 | How should mandatory requirements affect ranking? | Reject candidates that violate mandatory requirements; explain conflicts when none are feasible |
| S08-14 | How should the two alternative holidays be selected? | Choose high-quality alternatives with meaningful differences in route or experience balance |
| S08-15 | What if fewer than three suitable itineraries exist? | Show only suitable recommendations and explain when appropriate |
| S08-16 | How should the existing 31 curated packages relate to the new engine? | Preserve them as commercial products and use them as expert reference benchmarks |
| S08-17 | How should new destinations influence existing recommendations? | Allow future generated recommendations to improve, while preserving saved itinerary snapshots |
| S08-18 | How should final itinerary quality be verified? | Run an independent validator against every generated itinerary |
| S08-19 | What should happen if the engine reaches its computation limit? | Return the best validated candidates found, or offer human assistance if none exist |
| S08-20 | Should changes to the engine and ranking rules be versioned? | Version algorithms, rules and relevant knowledge data for reproducible recommendations |

## S09 · Stage 09 — Traveller Intelligence decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S09-01 | Should we preserve the existing feelings-based discovery approach? | Keep feelings as the primary discovery method |
| S09-02 | Which interest catalogue should we use? | Audit existing feelings and expand towards the proposed eight categories |
| S09-03 | Should Beaches and Coastal Living be separate feelings? | Keep them separate, with overlapping experience tags |
| S09-04 | How many primary feelings should customers select? | Up to three, ordered by importance |
| S09-05 | How should interest weights work? | Retain the existing 1.0, 0.6 and 0.4 weights initially |
| S09-06 | How should travel groups influence planning? | Use group type, composition, ages and stated preferences for relevant suitability checks |
| S09-07 | How should age influence recommendations? | Apply verified age restrictions and stated capabilities without unnecessary assumptions |
| S09-08 | Should the engine support different travel paces? | Relaxed, Balanced and Active, with Balanced as the default |
| S09-09 | How should Kotiya collect customer requirements? | Progressive collection: discovery, personalisation and booking requirements |
| S09-10 | What should the initial questionnaire ask? | Group type, feelings, duration and approximate travel dates |
| S09-11 | Should customers be able to choose specific destinations? | Allow preferred, mandatory and excluded destinations as advanced options |
| S09-12 | How should must-do experiences be handled? | Treat them as mandatory requirements and explain any feasibility conflicts |
| S09-13 | How should budgets be collected? | Optional during discovery, with flexible or strict budget options during personalisation |
| S09-14 | How should unspecified customer preferences be handled? | Use transparent neutral defaults and allow customers to change them |
| S09-15 | What if the customer has no specific interests? | Offer a surprise-me or balanced discovery option |
| S09-16 | How should accessibility and special requirements work? | Allow customers to specify them and enforce verified requirements during planning |
| S09-17 | Should changes in hotel category or group size regenerate the route? | Preserve the route and nights by default; revalidate capacity, eligibility and price |
| S09-18 | Should customers be able to change their feelings or travel pace after receiving recommendations? | Yes, offer a newly optimised holiday while preserving the original selected itinerary |
| S09-19 | How should we handle conflicting interests? | Optimise across weighted interests and offer meaningful alternatives |
| S09-20 | Should nationality influence itinerary recommendations? | Use nationality only where relevant to language, entry requirements or explicitly requested services |
| S09-21 | Should customers need an account before using Kotiya? | Allow discovery without registration; request necessary contact details when saving or enquiring |
| S09-22 | Should traveller profiles be reusable? | Allow customers to save, edit and reuse profiles with appropriate privacy controls |

## S10 · Stage 10 — Planning Constraint decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S10-01 | How should planning rules be classified? | Hard constraints, conditional constraints and soft preferences |
| S10-02 | Where should planning rules be managed? | Central versioned rule registry with tested implementations |
| S10-03 | Can high itinerary scores override hard constraints? | No, every hard constraint must pass |
| S10-04 | How should conflicting requirements be resolved? | Apply a defined priority hierarchy and explain unresolved conflicts |
| S10-05 | Should conditional rules allow exceptions? | Only explicitly defined, validated and recorded exceptions |
| S10-06 | Should an independent validator check every itinerary? | Yes, every generated itinerary and material modification |
| S10-07 | What should happen when a candidate fails validation? | Attempt bounded repair or try another candidate; never present it as valid |
| S10-08 | How should the automatic repair process work? | Use ordered, bounded repair strategies with mandatory requirement protection |
| S10-09 | Can Kotiya silently relax mandatory customer requirements? | No, offer a clearly explained alternative requiring customer acceptance |
| S10-10 | How should missing critical data be handled? | Exclude or mark affected candidates as provisional until required information is verified |
| S10-11 | How should optional missing data be handled? | Use transparent conservative defaults where appropriate |
| S10-12 | Should the rules be configurable through an admin dashboard? | Allow authorised configuration changes within tested parameter limits |
| S10-13 | How should global planning rule changes be published? | Draft, simulate, review and obtain authorised approval before publishing |
| S10-14 | How should temporary closures and safety updates be published? | Allow immediate authorised data overrides with an audit trail |
| S10-15 | Should previous rule versions be retained? | Retain version history, change reasons and rollback capability |
| S10-16 | Should Kotiya explain rejected recommendations? | Provide simple customer explanations and detailed internal diagnostic information |
| S10-17 | How should saved itineraries respond to updated rules? | Preserve saved snapshots and revalidate before booking or material changes |
| S10-18 | How should already confirmed bookings respond to critical safety or operational changes? | Flag affected bookings for immediate crew review and customer coordination |
| S10-19 | Should soft preference weights be independently configurable? | Version and test configurable weights within approved ranges |
| S10-20 | How should the system handle new features and new rule interactions? | Define explicit constraints and test interactions before enabling new behaviour |
| S10-21 | What should happen when no fully valid holiday can be generated? | Offer validated alternatives with explained differences or refer to the local crew |

## S11 · Stage 11 — Commercial Rules decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S11-01 | How should the commercial engine relate to itinerary construction? | Maintain a separate commercial engine with feasibility feedback to the planner |
| S11-02 | How should holiday costs be calculated? | Calculate individual accommodation, transport, experience and operational costs |
| S11-03 | How should pricing models be defined? | Support reusable per-person, room, property, group, vehicle and session pricing models |
| S11-04 | How should business profitability be managed? | Use configurable target gross margins and minimum margin thresholds |
| S11-05 | Should different service categories support different margins? | Yes, configurable category margins with an overall profitability check |
| S11-06 | Should quotations include a contingency allowance? | Yes, configurable allowances based on relevant cost risks |
| S11-07 | How should discounts be managed? | Apply configurable discounts while enforcing minimum margin rules, with authorised exceptions |
| S11-08 | How should transport prices be calculated? | Calculate actual service days, vehicle requirements, distance-related costs and driver expenses |
| S11-09 | Should scheduled transfer-only services be supported? | Yes, for approved coastal and single-region holidays with appropriate support |
| S11-10 | How should vehicle allocation work? | Select vehicles according to group size, luggage, comfort and availability |
| S11-11 | How should experience prices be handled? | Include selected experiences and price optional extras separately |
| S11-12 | Should supplier costs have validity dates? | Yes, maintain date-specific and seasonal rates with expiry checks |
| S11-13 | How should unavailable or expired supplier rates be handled? | Provide a clearly identified estimate or request a fresh supplier quotation |
| S11-14 | How should supplier selection be prioritised? | Quality, suitability, reliability and value, subject to commercial feasibility |
| S11-15 | What should customers see in their quotations? | Total and per-person prices, inclusions, exclusions and optional extras |
| S11-16 | How should currencies be managed? | Retain original supplier currencies, use USD for primary international quotations and support other display currencies |
| S11-17 | How should exchange rates be managed? | Use versioned exchange-rate snapshots with validity periods and configurable currency-risk allowances |
| S11-18 | How should supplier availability work at launch? | Assume all services are available |
| S11-19 | When should customers be asked to make payments? | Immediately after generating an itinerary |
| S11-20 | How should payment schedules be managed? | Support configurable deposits, balance deadlines and supplier-specific conditions |
| S11-21 | How should quotations respond to itinerary changes? | Generate a revised version with clearly explained price differences |
| S11-22 | How should cancellation and refund policies work? | Apply approved booking and supplier conditions, with authorised review of exceptions |
| S11-23 | Should booking status and payment status be tracked separately? | Yes, track reservations, payments and overall booking status independently |
| S11-24 | How should pricing changes affect confirmed bookings? | Preserve agreed prices and manage necessary changes through authorised customer coordination |
| S11-25 | Should the system track estimated versus actual holiday profitability? | Yes, record actual delivery costs and compare them with quotation estimates |
| S11-26 | How should commercial settings be managed? | Allow authorised dashboard management with validation, versioning and audit history |
| S11-27 | Should we reuse existing pricing and payment components? | Audit and reuse suitable components through adapters, with new tests for generated itineraries |

## S12 · Stage 12 — Testing & Quality Assurance decisions

| ID | Question | Approved answer |
| --- | --- | --- |
| S12-01 | How should testing be integrated into development? | Develop automated tests alongside each component |
| S12-02 | Which testing infrastructure should we use? | Retain Vitest and introduce fast-check for property-based testing |
| S12-03 | How should we test large input combinations? | Combine bounded exhaustive, pairwise, property-based and targeted scenario testing |
| S12-04 | How should hard constraints be tested? | Test positive, negative, boundary and deliberately corrupted cases |
| S12-05 | How many real-world expert scenarios should we establish initially? | At least 100 diverse scenarios |
| S12-06 | Who should evaluate itinerary quality? | Travel experts, driver-guides, target customers and business operators |
| S12-07 | How should expert quality be measured? | Structured multidimensional scoring, targeting an average of 8/10 and no dimension below 6/10 |
| S12-08 | Should generated holidays be required to exactly match reference itineraries? | No, accept different valid itineraries that meet the expected quality criteria |
| S12-09 | Should we compare Kotiya 2.0 with the existing engine? | Run comparative tests and expert evaluations before replacing it |
| S12-10 | How should new catalogue entries be tested? | Run automatic data validation and targeted affected-scenario tests |
| S12-11 | How should global rule changes be tested? | Run regression tests and compare affected recommendations before approval |
| S12-12 | How should test failures be recorded? | Save reproducible inputs, random seeds, rule versions and failure diagnostics |
| S12-13 | How should pricing calculations be tested? | Test individual cost models, margins, rounding, discounts, currencies and price reconciliation |
| S12-14 | How should immediate customer payments work when availability is unverified? | Allow immediate conditional deposits, clearly disclose pending confirmation and provide alternative or refund workflows |
| S12-15 | How should payment and booking integrations be tested? | Use sandbox transactions and test duplicates, failures, notifications, refunds and reconciliation |
| S12-16 | What performance targets should we use initially? | Target 2 seconds for standard generation and 5 seconds for complex generation, then validate through benchmarking |
| S12-17 | How should search execution limits be handled? | Use deterministic candidate limits and a separate service timeout, returning only validated candidates |
| S12-18 | What should our valid-scenario success target be? | At least 95% exact-match success on benchmark scenarios known to be feasible |
| S12-19 | How should the simulation programme scale? | Start with 1,000 profiles and progressively expand towards 100,000 or more in batches |
| S12-20 | How should existing bugs be handled after fixing them? | Create permanent regression tests for every meaningful resolved defect |
| S12-21 | When should Kotiya 2.0 be allowed into production? | After passing all critical constraints, commercial integrity checks, quality and performance acceptance criteria |
| S12-22 | How should Kotiya 2.0 be introduced? | Use feature flags, internal testing, shadow comparison and a controlled public rollout |
| S12-23 | What should happen when serious production failures occur? | Disable affected behaviour or roll back to a verified version, investigate and add regression tests |
| S12-24 | Should the development team maintain testing and architecture documentation? | Maintain versioned requirements, architecture decisions, rule documentation and test reports |
