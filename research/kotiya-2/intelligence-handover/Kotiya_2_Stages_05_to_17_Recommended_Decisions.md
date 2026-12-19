# Kotiya 2.0 — Intelligence enhancement decisions
## Stages 05–17 | Engineering handover to Claude
MadeForSriLanka · 19 December 2026 · Design baseline v1.0

### Status and authority
Stages 01–04 and Q05.1 were individually approved (40 decisions). The owner subsequently delegated the remaining architectural recommendations to the assistant. This document specifies the remaining 129 decisions, plus Q05.1 for continuity: 130 entries across 13 stages, bringing the enhancement decision register to 169 entries. These are design decisions, not implemented or tested features. The numbering and ten-decision structure for each remaining stage are editorial decisions made under that delegation.

This is an extension to the original 207-requirement Kotiya 2 master specification, not a replacement. Retain all original approved requirements unless an authorised change explicitly supersedes them. In particular, Dulan's frozen rules cannot be changed by this document. Numerical policies not already approved are proposals requiring calibration or owner approval as appropriate. Research candidates are not verified products. No repository changes or fresh test executions were performed in preparing this document.

### Instructions to Claude
1. Read the original 207 requirements, this extension, existing approved Stage 01–04 decisions and the actual repository. Record the current commit, migrations, test baseline and rule ownership. Map each requirement to existing code, gap, intended change and test; do not assume earlier audit findings still exist.
2. Preserve the modular TypeScript/PostgreSQL/Drizzle architecture where suitable. Extend shared canonical entities, immutable snapshots, typed domain contracts and existing rule registry; do not create 13 services or duplicate databases. Keep Kotiya 1 and existing bookings protected during migration.
3. Each decision below has a stable ID and an acceptance condition. Translate these into executable tests before implementation. Use pure assessments, controlled coordinator operations, independent validation and deterministic bounded search. Store evidence and uncertainty explicitly; never convert missing facts to zero travel, free price, maximum suitability or confirmed availability.
4. Apply progressive hybrid intelligence: observe quality metrics first, use calibrated ranking next, then improve construction where ranking alone cannot solve the problem. Safety, binding commitments, financial integrity and correctness fixes are enforced from the outset, not deferred to later modes.
5. Treat all customer-facing recommendations as distinct from confirmed reservations. Supplier availability, pricing and payments require appropriate verification and transactional controls. No automatic live supplier bookings or production migrations are authorised by this design document.

## 05 — Experience Intelligence
Purpose: understand what an experience actually delivers, who can participate and how it contributes to a holiday. Own experience assessments, not route scheduling, supplier transactions or traveller preference mutation.

### Q05.1 — Multidimensional experience identity and character (individually approved)
Use canonical experience identities with independent experiential and operational attributes, governed expert assessments, evidence-based knowledge, contextual suitability and knowledge-driven extensibility. Separate site, experience, variant, occurrence and supplier offer. **Acceptance:** two offers for one experience retain one experience identity; different activities at one site remain distinct; unknown attributes remain unknown.

### Q05.2 — Contextual experience hierarchy
Classify signature anchors, supporting experiences, local discoveries and spontaneous opportunities by their role in the specific holiday, not immutable prestige. Distinguish committed inclusions, optional opportunities and unscheduled suggestions; only realised or explicitly committed benefits count toward committed fulfilment. **Acceptance:** a cooking workshop can be an anchor for a culinary traveller and supporting for another; an optional safari cannot satisfy a mandatory safari.

### Q05.3 — Experience quality and authenticity
Use anchored expert rubrics for depth, distinctiveness, interpretation, engagement, authenticity and quality of delivery; record evidence, scope and confidence. Recognition, price and popularity are separate; community participation requires consent and responsible practice. **Acceptance:** popularity alone cannot increase authenticity; unsupported quality claims remain provisional; expert disagreement is visible.

### Q05.4 — Contextual interest and motivation fulfilment
Map experience attributes to ordered feelings and shared traveller objectives, with governed multi-benefit aggregation and diminishing returns. Preserve the existing feeling priority policy and first-choice rules; specialist repetition can be valuable. **Acceptance:** a single tea walk may serve scenery and local immersion without double counting time or the same benefit; test all 400 ordered feeling combinations at contract level.

### Q05.5 — Experience variants and participation
Represent variants, bundles, parent/child relationships, individual participants, prerequisites, eligibility, equipment and supplier offers separately. Enforce age, functional requirements and resource constraints independently; do not assume interest implies capability. **Acceptance:** parent and included child cannot be counted twice; distinct sibling variants may coexist only if genuinely separate and permitted; a child-ineligible variant cannot be assigned to that child.

### Q05.6 — Temporal and operational experience intelligence
Represent duration ranges, preparation, travel, opening windows, fixed slots, booking lead times, capacity, seasonal restrictions, meeting points and exit options. Consume date-specific seasonal and transport assessments. **Acceptance:** overlapping fixed slots, closed attractions and insufficient transfer time are rejected; a duration estimate is not silently treated as a guaranteed slot.

### Q05.7 — Anchor and dependency intelligence
Allow high-value or mandatory experiences to propose route anchors, required bases, minimum usable time and prerequisites. Resolve incompatible anchors through bounded search and authorised negotiation; never silently drop commitments. **Acceptance:** a fixed-date event can alter route construction; infeasible competing anchors produce a structured conflict, not a false success.

### Q05.8 — Variety, complementarity and repetition
Assess marginal benefit across the entire holiday, distinguishing repeated categories from repeated experiences. Combine signature, supporting and local experiences according to preferences, energy and time. **Acceptance:** repeated generic viewpoints have diminishing value, while distinct specialist birding sessions may remain valuable; optional items do not inflate committed diversity.

### Q05.9 — Experience discovery and publication readiness
Use staged research, verification, approval, publication and suspension; verify location, access, timing, eligibility, safety, supplier terms and consent as applicable. Preserve the earlier approved catalogue expansion, including 21 commercial priorities and 99 en-route candidates, without assuming bookability. **Acceptance:** unverified high-risk activities cannot become confirmed inclusions; disabling an offer does not delete the experience identity or historical bookings.

### Q05.10 — Unified Experience Intelligence
Publish a typed contextual assessment containing eligibility, relevance, benefit contributions, duration, constraints, verification needs and proposed operations. Share canonical knowledge and objective registry; independently validate actual occurrences. **Acceptance:** new supported experiences require data changes only; duplicate evidence cannot inflate quality; full pipeline tests cover variants, anchors, timing and participation.

## 06 — Seasonal Intelligence
Purpose: distinguish typical seasonal conditions, dated forecasts, operational restrictions and uncertainty; assess the actual date of each occurrence, not just arrival month.

### Q06.1 — Multilayer seasonal knowledge
Represent regional climate normals, activity-specific suitability, dated observations, forecasts and authoritative closures as distinct evidence types. Use versioned data and explicit freshness. **Acceptance:** a forecast cannot overwrite long-term climate knowledge; an active closure takes precedence over favourable normals.

### Q06.2 — Date-aware itinerary assessment
Assign local calendar dates to every day and occurrence; assess cross-month, cross-year and leap-day trips using actual visit dates. Keep unknown dates as explicit preliminary scenarios. **Acceptance:** a trip spanning two months applies both months' rules; invalid dates fail runtime validation.

### Q06.3 — Regional and microclimate intelligence
Support overlapping climate zones, elevation, coastal exposure and site-specific exceptions; avoid island-wide monsoon rules. **Acceptance:** two nearby sites with different exposure can have different suitability; missing local evidence is not assumed favourable.

### Q06.4 — Experience-specific environmental suitability
Assess rain, heat, humidity, wind, sea state, visibility, water levels and other relevant factors per activity using governed thresholds and operator rules. Distinguish comfort from safety and closure. **Acceptance:** a beach stay may remain suitable while a specific water activity is suspended; unsafe conditions cannot be offset by high interest.

### Q06.5 — Wildlife and natural phenomenon intelligence
Represent seasonal wildlife opportunities and natural events as evidence-based likelihood or qualitative opportunity, never guarantees. Respect protected-area rules and ethical wildlife practices. **Acceptance:** no promised sighting; park closure excludes affected occurrences; alternatives preserve relevant objectives where feasible.

### Q06.6 — Seasonal coastal selection
Compare coastlines and micro-destinations using actual dates, desired beach or Coastal Living activities, comfort, access and traveller commitments. Preserve the approved policy that primary feeling and commitments receive appropriate priority, subject to binding safety and operational constraints. **Acceptance:** out-of-season preference may be offered with accurate expectations when feasible; unsafe swimming or boating is not implied.

### Q06.7 — Seasonal substitution and flexible scheduling
Propose suitable date, site, activity or sequence alternatives; preserve mandatory commitments unless explicitly authorised. Prefer flexible windows where uncertainty is consequential. **Acceptance:** closed activity cannot be labelled included through an unverified substitution; alternatives carry distinct evidence and trade-offs.

### Q06.8 — Forecast and disruption overlays
Capture time-sensitive weather and closure data as immutable request overlays, with source, observed time, expiry and fallback policy. Do not rely on long-range forecasts as precise predictions. **Acceptance:** replay uses the captured overlay; expired or unavailable data downgrades confidence rather than fabricating conditions.

### Q06.9 — Seasonal uncertainty and communication
Distinguish verified restriction, likely suitability, conditional opportunity and unknown. Provide actionable warnings without arbitrary certainty percentages or unsupported guarantees. **Acceptance:** unknown month scores do not default to 100; a closure is binding, a typical rainy period is not automatically a closure.

### Q06.10 — Unified Seasonal Intelligence
Provide one date- and entity-scoped seasonal assessment service consumed by destination, experience, transport, accommodation and validation modules. **Acceptance:** test all month boundaries, seasonal alternatives, contradictory evidence, closures and replay; independently review representative Sri Lankan seasonal scenarios.

## 07 — Transport and Route Intelligence
Purpose: model actual multimodal journeys and driver-guide operations. Use OSM/OSRM and existing infrastructure through adapters; MapLibre is presentation, not a routing engine.

### Q07.1 — Canonical multimodal journey model
Represent directed legs, access points, modes, distances, duration estimates, transfers, waiting, luggage, resource use and provenance. Distinguish rail, road, boat, walking and other supported modes. **Acceptance:** scenic train travel is counted once as a journey and experience, with road time and total elapsed time separately correct.

### Q07.2 — Network-based travel estimates
Use network routes, relevant entrances and mode-specific estimates; capture provider version and route assumptions. Straight-line distance is a prefilter only. **Acceptance:** missing routes never become zero minutes; directional or mode restrictions are respected; route failures yield structured uncertainty.

### Q07.3 — Realistic Sri Lankan travel burden
Apply governed road-class, terrain, congestion and operational allowances, calibrated against driver-guide observations. Reconcile the original 20% allowance with the audited road-data method before changing it; do not stack buffers blindly. **Acceptance:** mountain routes and urban transfers reflect evidence; buffer provenance is visible and not duplicated.

### Q07.4 — Route coherence and bounded exploration
Generate diverse feasible route families, using mandatory anchors, directed connectivity and contextual clusters. Penalise unnecessary backtracking and compare alternatives without imposing rigid geographical sequences. **Acceptance:** fallback route families are tried when earlier candidates fail scheduling or validation, within the global budget.

### Q07.5 — Scenic and experiential journeys
Represent scenic rail, road and boat journeys as transport with optional independent experiential benefits. Include boarding, waiting, transfers and actual availability; never assume rail tickets are confirmed. **Acceptance:** a train segment cannot simultaneously charge or count a duplicate road transfer for the same travellers unless required and modelled.

### Q07.6 — En-route discovery optimisation
Evaluate incremental detour time against the actual directed route, visit duration, access, opening windows and arrival commitments. Use canonical entities from the 99-candidate register after verification. **Acceptance:** a detour that breaks a fixed arrival or daily limit is excluded; the same attraction is not duplicated across corridor records.

### Q07.7 — Driver-guide and vehicle resource intelligence
Model vehicle capacity, luggage, driver availability, guide requirements, rest, pickup/drop-off and subgroup conflicts. Apply approved operating policies and applicable verified requirements. **Acceptance:** one vehicle cannot serve overlapping incompatible assignments; driver rest and resource constraints cannot be waived by scoring.

### Q07.8 — Arrival, departure and gateway intelligence
Use actual flight times, airport access, check-in, baggage, buffers and overnight implications; handle unknown flights conditionally. **Acceptance:** early departure cannot rely on an impossible transfer; first/last day usable time reflects flight timing rather than full-day assumptions.

### Q07.9 — Cumulative movement and relocation burden
Assess road time, total journey time, hotel changes, packing, early departures and repeated long days separately from activity intensity. Preserve existing 6-hour driving and 10-hour day hard limits and approved pace policies unless formally changed. **Acceptance:** rail does not inflate driving time; a slower alternative genuinely improves relevant burden or leisure metrics.

### Q07.10 — Unified Transport Intelligence
Publish directed journey assessments and resource requirements with uncertainty and evidence; cache by network version, mode and context. Independently recompute itinerary transport totals. **Acceptance:** reference network tests, route continuity, missing data, multimodal accounting, driver-guide review and deterministic bounded execution pass.

## 08 — Holiday Rhythm Intelligence
Purpose: optimise the lived sequence of a holiday, not merely fit activities into days.

### Q08.1 — Contextual holiday phases
Represent arrival, discovery, immersion, active exploration, recovery and departure as flexible objectives rather than fixed templates. **Acceptance:** short holidays need not contain every phase; specialist trips can legitimately repeat a phase.

### Q08.2 — Usable time and daily timeline
Construct dated start/end windows including transfers, preparation, meals, rest, check-in and fixed appointments. Separate elapsed time from activity and driving time. **Acceptance:** two activities with overlapping fixed slots fail even when total minutes fit; no day exceeds approved limits.

### Q08.3 — Multidimensional daily load
Assess physical effort, driving, environmental exposure, cognitive/social intensity and early starts independently; use individual capabilities and preferences. **Acceptance:** a low-walking safari may still carry substantial travel or comfort burden; no invented medical thresholds.

### Q08.4 — Cumulative recovery intelligence
Assess consecutive demanding days and propose rest, lighter activities or flexible starts. Distinguish binding individual restrictions from soft recovery preferences. **Acceptance:** a series of individually feasible days can trigger a cumulative burden finding; explicit commitments remain preserved or negotiated.

### Q08.5 — Protected leisure and spontaneous time
Allocate intentional uncommitted time according to pace, duration, phase and Coastal Living or wellness objectives. Do not fill it automatically with low-value attractions. **Acceptance:** optional suggestions do not consume protected time unless accepted; relaxed alternatives demonstrate actual leisure improvement.

### Q08.6 — Emotional journey progression
Use contextual experiential contrast, anticipation, memorable anchors and satisfying closure as soft quality objectives. Do not claim to predict emotions or force a universal story arc. **Acceptance:** specialist repetition and simple restorative holidays are not penalised merely for lacking dramatic variety.

### Q08.7 — Activity timing and sequencing
Use time-of-day suitability, fixed bookings, daylight, transport, meals and individual preferences to sequence experiences. **Acceptance:** a morning-only experience cannot be scheduled in the afternoon; ordering is checked independently of total duration.

### Q08.8 — Group rhythm and flexible participation
Support shared activities, optional participation and resource-feasible parallel experiences with reunion points and supervision. **Acceptance:** subgroup schedules respect shared driver, guide and vehicle constraints; individual opt-out does not erase another traveller's commitment.

### Q08.9 — Rhythm-aware controlled optimisation
Propose moving, replacing, shortening or rescheduling eligible occurrences; assess impact on commitments, cost and other objectives. **Acceptance:** changes are bounded, immutable and revalidated; no silent deletion of mandatory experiences or protected leisure.

### Q08.10 — Unified Holiday Rhythm Intelligence
Publish day and trip-level rhythm assessments and proposals; use actual timeline data, not labels such as relaxed alone. **Acceptance:** independent expert review, fixed-slot conflict tests, cumulative-load tests and baseline comparison demonstrate meaningful improvement.

## 09 — Accommodation Intelligence
Purpose: understand the stay as part of the holiday, not a generic hotel category.

### Q09.1 — Canonical property, room and offer identity
Separate property, room type, occupancy configuration, facilities, rate plan, supplier offer and dated availability. **Acceptance:** multiple offers for one room do not create duplicate properties; historical quotes remain reproducible.

### Q09.2 — Property character and experiential value
Curate atmosphere, architecture, service, privacy, landscape, local connection, wellness and distinctive features with evidence. Preserve existing Simple/Boutique/Luxury categories as governed commercial guidance, not universal quality scores. **Acceptance:** boutique preference does not automatically imply high price; unknown facilities remain unknown.

### Q09.3 — Personalised accommodation matching
Match group, individual needs, budget, atmosphere, phase, location and preferences. Support selective luxury and explicit property commitments. **Acceptance:** luxury final stay does not upgrade all nights; a high-budget traveller may still prefer simple stays.

### Q09.4 — Room allocation and occupancy feasibility
Calculate room configurations, age rules, beds, capacity, sharing preferences, accessibility and required facilities using verified property rules. **Acceptance:** no over-capacity rooms; children and adults allocated according to actual rules; unknown room configuration cannot be confirmed.

### Q09.5 — End-to-end accommodation accessibility
Assess arrival access, paths, entrances, room and bathroom facilities, lifts and relevant assistance; require supplier verification where necessary. **Acceptance:** a property-level accessible label cannot override a missing required bathroom or access feature.

### Q09.6 — Location and exploration catchment
Evaluate actual property access points and their effect on daily travel, excursions, walkability and lifestyle. **Acceptance:** moving to a remote property triggers affected journey and schedule recalculation; town-centre coordinates cannot stand in for all properties.

### Q09.7 — Exceptional stays as holiday anchors
Allow distinctive accommodation to influence base and night selection when it materially serves traveller objectives. Compare incremental cost, travel and opportunity value. **Acceptance:** a property anchor cannot override binding route, budget or availability constraints; no forced luxury upsell.

### Q09.8 — Availability, rates and substitution
Consume dated availability and rate evidence through commercial interfaces; distinguish estimates, on-request offers and confirmed inventory. Provide objective-preserving alternatives and explicit consent for committed changes. **Acceptance:** unavailable property cannot be confirmed; a substitute preserves required occupancy and facilities.

### Q09.9 — Accommodation continuity and alternatives
Compare staying versus relocating and offer one recommended property with up to two meaningful alternatives, consistent with the original specification. Recalculate only affected components when feasible. **Acceptance:** alternatives are not duplicates; changing a hotel does not unnecessarily rebuild unrelated holiday phases.

### Q09.10 — Unified Accommodation Intelligence
Publish property suitability, room requirements, access, verification needs and candidate proposals; commercial owns pricing, validator owns feasibility. **Acceptance:** occupancy, accessibility, availability, location, selective luxury and substitution tests pass; expert assessment confirms accommodation alignment.

## 10 — Commercial Intelligence
Purpose: produce financially viable, transparent, reproducible land-package estimates and quotes without distorting traveller suitability.

### Q10.1 — Canonical commercial model
Represent suppliers, offers, cost components, rate plans, taxes, currencies, effective dates, terms and quote revisions independently from experiences and properties. Use integer minor units and explicit currency. **Acceptance:** no floating-point money drift; expired rates are not silently used as current.

### Q10.2 — Complete cost composition
Calculate accommodation, vehicle, driver-guide, activities, tickets, meals where included, transfers, taxes, fees and contingency with clear inclusion rules. Separate per-person, per-room, per-vehicle and per-group costs. **Acceptance:** shared resources are charged once; optional activities are not charged as included; totals reconcile to line items.

### Q10.3 — Pricing, margin and discount governance
Use approved target and minimum margins, contingency and discount policies from the original specification. Define margin versus markup explicitly; require approval for policy changes and prohibit below-floor quotes unless authorised policy explicitly permits them. **Acceptance:** rounding and discounts cannot accidentally violate minimum margin; internal cost and margin are not exposed to customers.

### Q10.4 — Currency and rate uncertainty
Capture exchange-rate source, timestamp, currency pair, validity and rounding policy. Distinguish indicative estimates from firm quotes; show material exclusions and price uncertainty. **Acceptance:** identical captured rates reproduce totals; stale or missing rates prevent unsupported firm quotes.

### Q10.5 — Budget and marginal value optimisation
Compare feasible alternatives by traveller value, total cost and scoped spending preferences. Support selective luxury and controlled reallocation without silently increasing a binding budget. **Acceptance:** increasing budget expands the feasible set under unchanged prices; no over-budget candidate is represented as meeting a binding limit.

### Q10.6 — Group, room and vehicle costing
Consume validated occupancy, age-at-travel, vehicle capacity and participation assignments; calculate applicable supplier pricing rules. **Acceptance:** changing group size recalculates affected costs and resources; child rates use the correct date and supplier policy.

### Q10.7 — Availability and quote readiness
Separate indicative, on-request, verified and confirmed inventory; capture evidence and expiry per component. Treat unknown rates or capacity as unresolved, not free or available. **Acceptance:** unavailable or unverified mandatory components block unsupported confirmation; quotes clearly identify pending components.

### Q10.8 — Booking, deposits and payment integrity
Preserve the original conditional deposit workflow with disclosure, alternative/refund handling and explicit confirmation. Use idempotency, transactional state transitions, verified payment callbacks and reconciliation; never let the planner itself execute a payment. **Acceptance:** duplicate callbacks cannot double-charge; failed or refunded payments reconcile; customer consent and terms are recorded.

### Q10.9 — Commercial revision and alternatives
Version estimates and quotes; reprice affected dependencies after authorised changes; show differences and expiry. Preserve prior accepted quotes and bookings according to contractual terms. **Acceptance:** a hotel change updates relevant price and travel without rewriting unrelated components; price changes require appropriate customer acknowledgement.

### Q10.10 — Unified Commercial Intelligence
Publish typed cost, price, margin, availability, uncertainty and feasibility assessments; independently recompute financial invariants. **Acceptance:** unit, property, integration and sandbox payment tests cover currencies, occupancy, discounts, taxes, deposits, reconciliation and access control.

## 11 — Construction and Optimisation
Purpose: coordinate the intelligence domains to construct diverse, feasible holidays within deterministic computation limits.

### Q11.1 — Canonical planning context
Normalise and validate external inputs; capture immutable traveller objectives, knowledge, rules, engine version and external overlays. **Acceptance:** invalid dates, ages, durations and contradictory commitments return structured errors; equivalent inputs replay semantically identically.

### Q11.2 — Hierarchical candidate generation
Use contextual region and route families, mandatory anchors, base candidates and diverse bounded partial routes. Do not prune mandatory opportunities solely by soft scores. **Acceptance:** small reference cases compare against exhaustive solutions; search considers alternative families after downstream failure.

### Q11.3 — Joint base and night allocation
Allocate exact requested nights where feasible, considering usable days, minimum/ideal/maximum guidance, marginal stay value, protected leisure and accommodation options. **Acceptance:** nights sum correctly, days are N+1 for the standard overnight trip model, and shorter/longer alternatives are clearly labelled rather than silently substituted.

### Q11.4 — Timeline and resource scheduling
Construct dated occurrences and directed journeys with fixed slots, flexible windows, preparation, meals, rest, check-in, resources and participation. **Acceptance:** actual temporal overlaps, impossible connections and shared-resource conflicts are rejected independently.

### Q11.5 — Early commercial and operational feasibility
Use inexpensive conservative feasibility bounds before expensive detailed construction; defer uncertain decisions with explicit verification needs. **Acceptance:** no pruning based on unsupported price or availability assumptions; detailed quote and validation still required.

### Q11.6 — Controlled domain proposals
Intelligence modules assess immutable candidates and return typed proposals; only the coordinator authorises route, night, activity, accommodation and resource operations. **Acceptance:** no shared mutation, recursive domain loops or unauthorised commitment changes; every revision records reason and lineage.

### Q11.7 — Bounded multi-objective optimisation
Use governed scoring, diversity-aware beam search and bounded Pareto-aware comparison; preserve meaningful trade-offs and avoid duplicate benefit contributions. **Acceptance:** dominated alternatives are removed when genuinely dominated across relevant objectives; deterministic ties and diversity are reproducible.

### Q11.8 — Global computation budget and search transparency
Allocate deterministic operation budgets across generation, scheduling, repair and alternatives, with a separate emergency timeout. Record beam pruning, limits, truncation and interruption; never claim exhaustive search when bounded. **Acceptance:** pathological requests terminate; only validated candidates are returned; interrupted search is explicitly labelled.

### Q11.9 — Dependency-aware revisions and negotiation
Apply authorised profile or itinerary changes through immutable revisions, recalculate affected dependencies and preserve unrelated commitments. **Acceptance:** incremental results agree with full recomputation for equivalent inputs; substitutions and duration changes require scoped authority.

### Q11.10 — Unified planning coordinator
Orchestrate snapshot → route → nights → timeline → accommodation/commercial → independent validation/repair → quality/ranking → explanations. Use bounded feedback rather than a rigid one-pass pipeline. **Acceptance:** end-to-end scenarios demonstrate valid, reproducible results, structured assistance when no feasible candidate is found and no uncontrolled retries.

## 12 — Validation and Repair
Purpose: independently establish actual feasibility and commitment compliance; do not trust generator flags or scoring.

### Q12.1 — Independent validator architecture
Use a separate invariant implementation over canonical candidate data and the same versioned evidence, not generator success flags. Maintain rule IDs, authority, applicability and structured violations. **Acceptance:** deliberately corrupted candidates fail even if generator flags claim success.

### Q12.2 — Structural and calendar integrity
Validate itinerary shape, unique IDs, date continuity, exact nights, day count, accommodation continuity, route start/end and occurrence references. **Acceptance:** a 14-night candidate with five days, missing night or broken route continuity is rejected.

### Q12.3 — Temporal and transport feasibility
Recompute directed journey times, actual road minutes, elapsed day duration, fixed windows, transfers, check-in and resource occupancy. Apply approved hard limits. **Acceptance:** missing leg, overlapping slots, understated driving and impossible train connection fail or remain explicitly unresolved, never confirmed.

### Q12.4 — Eligibility, accessibility and environmental safety
Validate each participant against actual experience, property and transport requirements, date-specific restrictions and relevant safety evidence. Preserve the approved under-12 suitability rule and minimum age checks independently. **Acceptance:** age alone cannot override child suitability; missing critical evidence blocks unsupported confirmation.

### Q12.5 — Commitments, exclusions and substitution integrity
Verify actual occurrences and destinations against binding requirements, including excluded sites reached via excursions. Replace free-text exceptions with typed authorised substitutions and evidence. **Acceptance:** arbitrary provisional text cannot satisfy a mandatory experience; unauthorised removal or substitution fails.

### Q12.6 — Commercial and resource integrity
Independently check occupancy, vehicle capacity, supplier availability status, price reconciliation, currency, budget and approved margin policy. **Acceptance:** a high-quality but over-budget or over-capacity candidate cannot be presented as compliant.

### Q12.7 — Structured violation and uncertainty taxonomy
Distinguish invalid, unresolved verification, soft quality finding and valid; include rule ID, affected entities, evidence and repairability. Conditional hard requirements are binding when applicable. **Acceptance:** unknown safety-critical facts cannot be downgraded to a mere quality penalty.

### Q12.8 — Controlled repair operations
Propose minimal-impact moves, alternate slots, base changes, resource changes or authorised substitutions. Revalidate all affected invariants and recompute price and quality; maintain immutable lineage. **Acceptance:** repair cannot silently remove commitments or introduce new violations; stale extras are rechecked.

### Q12.9 — Bounded repair and assistance
Use deterministic repair budgets, cycle detection and progress criteria. If no valid result is found, return structured conflicts and possible authorised next steps rather than false success. **Acceptance:** cyclic repair terminates; valid alternatives remain clearly distinguished from unresolved plans.

### Q12.10 — Unified validation acceptance
Maintain positive, negative, boundary, corruption and mutation tests per hard rule, plus an independent reference oracle where practical. **Acceptance:** all applicable hard-rule tests pass, every known defect has a regression test, and no critical violation reaches a customer-facing compliant state.

## 13 — Quality and Recommendations
Purpose: measure realised holiday value independently from construction heuristics and present genuinely useful alternatives.

### Q13.1 — Canonical fulfilment assessment
Assess actual included occurrences, accommodation, journeys, leisure and individual/group outcomes against the resolved objective snapshot. Separate potential from realised fulfilment. **Acceptance:** unscheduled optional activities cannot inflate committed quality.

### Q13.2 — Governed non-duplicative scoring
Use stable objective definitions, measurement and aggregation policies; distinguish authority, importance, evidence and fulfilment. Calibrate weights rather than invent universal scores. **Acceptance:** duplicated evidence or overlapping labels cannot multiply the same benefit; hard constraints are not scoreable trade-offs.

### Q13.3 — Contextual quality dimensions
Assess traveller alignment, meaningful experience depth, geographical coherence, season, rhythm, comfort, authenticity, accommodation, group fairness and value as applicable. **Acceptance:** a restorative trip is not penalised for low activity count; specialist repetition is assessed contextually.

### Q13.4 — Meaningful alternative generation
Return up to three distinct validated options with relevant trade-offs, such as stronger discovery, more leisure or better value, when available. Do not force three options. **Acceptance:** slower means actual relevant improvement in leisure or burden, not merely fewer bases; near-identical routes are not presented as distinct without meaningful differences.

### Q13.5 — Ranking and Pareto-aware selection
Rank feasible options with governed objective priorities, deterministic ties and diversity; preserve useful non-dominated trade-offs within bounds. **Acceptance:** ranking cannot resurrect invalid candidates; selected options are reproducible for identical snapshots.

### Q13.6 — Personalised explanation intelligence
Generate evidence-grounded explanations of why destinations, experiences and stays suit the traveller, and disclose material compromises. Use structured reasons from the engine; optional AI presentation cannot invent facts. **Acceptance:** explanations correspond to actual itinerary and objective evidence, with no unsupported availability or wildlife guarantees.

### Q13.7 — Customer-facing recommendation states
Clearly distinguish compliant preliminary plan, pending verification, authorised alternative and assistance required; show included versus optional, estimated versus confirmed prices and material exclusions. **Acceptance:** overall status matches the displayed option, not a different candidate in the pool.

### Q13.8 — Progressive interaction and comparison
Expose simple choices and targeted clarifications rather than internal scoring complexity; show the consequences of authorised changes. **Acceptance:** selecting an alternative preserves its own commitments and quote version; no silent profile rewrite.

### Q13.9 — Independent tourism quality rubric
Use blind expert comparison against the existing engine and original 31 ready trips; apply the original average ≥8/10 and no dimension below 6/10 acceptance requirement, with applicable dimension definitions calibrated independently. **Acceptance:** reviewers do not simply reproduce internal scoring; hard failures remain separate rejection gates.

### Q13.10 — Unified recommendation intelligence
Publish validated candidate references, fulfilment, trade-offs, confidence and explanations through a stable presentation contract. **Acceptance:** baseline comparison, ablation, duplicate-option, status consistency and explanation-grounding tests demonstrate value without regression.

## 14 — Resilience and Confidence
Purpose: support practical holidays when knowledge, weather, suppliers or travel conditions change, without making unsupported promises.

### Q14.1 — Evidence-based confidence model
Represent confidence per attribute, occurrence and commitment using source, freshness, verification and applicability; avoid arbitrary universal percentages. **Acceptance:** a verified route does not imply verified hotel availability; uncertainty is scoped and traceable.

### Q14.2 — Disruption knowledge and overlays
Capture dated closures, road disruptions, supplier cancellations, weather warnings and relevant operational events as versioned overlays. **Acceptance:** affected entities and dates are correctly identified; historical snapshots remain reproducible.

### Q14.3 — Contingency and alternative readiness
Identify feasible alternatives for consequential risks, including alternate activities, bases, transport and time windows. Avoid reserving or charging alternatives without consent. **Acceptance:** alternatives preserve relevant objectives and eligibility; contingency is not falsely counted as included.

### Q14.4 — Dependency-aware impact analysis
Trace changes through journeys, schedules, accommodation, resources, costs and commitments; prioritise affected candidates and bookings. **Acceptance:** a road closure triggers relevant recalculation without unnecessary unrelated changes.

### Q14.5 — Controlled replanning
Generate minimal-impact revisions using existing coordinator and repair contracts; preserve confirmed arrangements and obtain authorisation for material changes. **Acceptance:** a cancelled activity cannot be silently replaced; revised price and timing are disclosed.

### Q14.6 — External provider failure handling
Use bounded retries, timeouts, circuit breaking where justified and explicit stale-cache policy. Fail closed for critical unknowns and degrade gracefully for noncritical data. **Acceptance:** provider outage does not produce zero travel or confirmed inventory; no unbounded retry loop.

### Q14.7 — Operational escalation and assistance
Create structured assistance cases for unresolved safety, supplier, commitment or payment issues, with affected entities and next actions. **Acceptance:** no feasible plan is honestly reported; assistance is not counted as exact-match success.

### Q14.8 — Customer and staff communication
Provide actionable, role-appropriate warnings and revision summaries; protect internal costs and sensitive traveller details. **Acceptance:** customers see material changes and uncertainty, staff see authorised operational detail, and messages do not imply unverified confirmations.

### Q14.9 — Resilience simulation and fault injection
Test unavailable providers, stale data, closures, cancellations, duplicate events and partial failures using controlled fixtures. **Acceptance:** safe degradation, idempotency, recovery and deterministic replay are demonstrated without real supplier transactions.

### Q14.10 — Unified resilience intelligence
Publish risk findings, verification needs, contingency proposals and escalation state through shared contracts. **Acceptance:** disruption scenarios preserve safety, commitments, commercial integrity and clear status; no separate competing planner is introduced.

## 15 — Continuous Learning
Purpose: improve tourism knowledge and planning quality through governed evidence, not uncontrolled self-modification.

### Q15.1 — Structured feedback taxonomy
Capture traveller, driver-guide, supplier and expert feedback against versioned entities, occurrences and objectives. Separate observed facts, subjective preferences and operational incidents. **Acceptance:** one negative preference does not automatically downgrade a destination for everyone.

### Q15.2 — Privacy and consent governance
Collect only necessary feedback, minimise identifiers, enforce access controls and retention policies, and avoid sensitive inference. **Acceptance:** personal details are not copied into public knowledge or unrestricted traces; deletion and retention workflows are tested.

### Q15.3 — Evidence quality and conflict resolution
Track source, scope, timestamp and reliability; preserve conflicting observations and require appropriate human review. **Acceptance:** repeated identical feedback does not inflate evidence; an unverified anecdote cannot override an authoritative closure.

### Q15.4 — Driver-guide operational knowledge
Capture actual journey durations, access changes, practical scheduling and local observations; calibrate estimates using representative evidence. **Acceptance:** outliers and route context are retained; no automatic global buffer change from a single journey.

### Q15.5 — Traveller outcome and preference learning
Measure fulfilment, satisfaction, accepted alternatives and reasons for rejection with consent. Keep request-specific preferences separate from aggregate learning. **Acceptance:** individual corrections do not become demographic stereotypes or silently alter another traveller's profile.

### Q15.6 — Knowledge improvement backlog
Prioritise missing or stale facts by planning impact, risk, usage and verification cost; assign owner and review state. **Acceptance:** high-risk missing facts receive appropriate priority; publication requires applicable checks.

### Q15.7 — Governed calibration and experimentation
Propose changes to quality weights, heuristics and estimates using offline comparisons, holdout scenarios and ablation. Require owner approval for business policy changes. **Acceptance:** no production self-modification; improvements are versioned and reversible.

### Q15.8 — Operational and quality observability
Measure search truncation, latency, validation failures, assistance, exact-match rate, quality and commercial discrepancies by relevant scenario class. **Acceptance:** metrics distinguish invalid, unresolved and valid outcomes; no misleading success rate from counting assistance as a match.

### Q15.9 — Controlled AI-assisted research
AI may propose structured research, evidence extraction and interpretation for human verification; deterministic core must work without AI. **Acceptance:** unsupported generated facts cannot publish automatically; accepted evidence and provenance are captured.

### Q15.10 — Unified learning governance
Use feedback → review → proposed knowledge/configuration revision → targeted tests → approval → atomic publication → monitoring/rollback. **Acceptance:** all production changes are traceable, independently tested and reversible; frozen rules remain protected.

## 16 — Testing and Acceptance
Purpose: prove correctness, tourism quality, performance and maintainability before production influence.

### Q16.1 — Requirement traceability and test-first workflow
Map original 207 requirements and enhancement decisions to rule IDs, code, tests, evidence and release gates. Write failing regression or acceptance tests before changes. **Acceptance:** no requirement marked implemented solely because a module exists; unresolved conflicts are explicitly recorded.

### Q16.2 — Unit and contract testing
Test pure domain functions, runtime schemas, typed boundaries, evidence precedence, money, dates, identities and dependency declarations. **Acceptance:** supported data changes do not require special-case code; invalid external input is rejected consistently.

### Q16.3 — Independent hard-rule and corruption testing
Use positive, negative, boundary, mutation and corrupted-candidate tests with independent expected results. **Acceptance:** all applicable hard constraints pass; proposed initial target at least 100 deliberately corrupted scenarios, expanded by risk and rule coverage.

### Q16.4 — Property-based and metamorphic testing
Use reproducible seeds and generated combinations, including multiple mandatory inclusions/exclusions, invalid inputs, cross-month dates, mixed groups and missing evidence. Test determinism, authority, scope, idempotency and incremental/full equivalence. **Acceptance:** preserve failing seeds; start with original 1,000 profiles, scale to 10,000 extended and 100,000 stress in batches; no claim of exhaustive coverage.

### Q16.5 — Independent reference algorithms
Use exhaustive small synthetic route, night, schedule and allocation cases plus wider-search reference comparisons. **Acceptance:** measure heuristic quality loss and missed feasible solutions; bounded search is not assumed globally optimal.

### Q16.6 — Expert tourism acceptance suite
Maintain at least 100 independently designed diverse scenarios, including first-time/returning, family, coastal, specialist, accessibility, budget, remote and seasonal cases. Use driver-guides, tourism specialists and target customers as appropriate. **Acceptance:** original quality threshold average ≥8/10, no dimension below 6/10; hard constraints separately pass.

### Q16.7 — Baseline, regression and catalogue tests
Compare current and enhanced engines using identical compatible inputs and knowledge, including all 31 ready trips; test catalogue additions and global rule changes. **Acceptance:** no unexplained regression in approved behaviour; every meaningful resolved defect has a permanent test. Do not preserve known bugs as expected behaviour.

### Q16.8 — Performance and bounded search gates
Retain original standard 2-second and complex 5-second generation targets and ≥95% exact-match success on independently known feasible benchmarks. Define hardware, dataset, timing statistic and scenario classes before measuring; proposed P95 reporting complements rather than silently redefines original targets. **Acceptance:** measure latency distribution, memory, operation counts and truncation; assistance is not exact-match success.

### Q16.9 — Integration, security and commercial acceptance
Test database migrations, external adapters, cache invalidation, end-to-end UI/API, authorisation, privacy, quote integrity and sandbox payment flows. **Acceptance:** no critical security or financial defect; duplicate callbacks, stale data and failed migrations are handled safely.

### Q16.10 — Tiered CI and release gates
Use fast developer tests, PR lint/typecheck/unit/integration/build, extended property/reference suites and release expert/performance/security gates. Record commit, seed, versions, fixtures and reports. **Acceptance:** no release with unresolved critical correctness, commercial or safety failures; quality and performance gates pass or authorised policy explicitly resolves noncritical deviations.

## 17 — Migration and Implementation
Purpose: evolve the existing Kotiya 2 implementation safely, preserving approved business behaviour and existing customer operations.

### Q17.1 — Repository reconciliation and baseline
Inspect current branch, commit, schema, modules, rule registry, tests and deployment state. Classify retain, extend, refactor or replace; map all requirements and audit findings. **Acceptance:** current evidence replaces stale audit assumptions; baseline test and performance reports are captured before changes.

### Q17.2 — Architecture and contract foundation
Extend canonical snapshots, runtime schemas, typed findings, objective registry, versioning, tracing and controlled coordinator interfaces. **Acceptance:** no redundant domain models or competing validators; contract tests and compatibility adapters pass.

### Q17.3 — Correctness-first remediation
Prioritise date awareness, timeline conflicts, child eligibility, commitment substitution, structural validation, missing transport and bounded search defects. **Acceptance:** each reproduced defect has a failing test followed by a passing fix; no unrelated rewrite.

### Q17.4 — Knowledge and schema evolution
Use additive migrations, backfill, validation, transition, observation and controlled retirement. Keep unknowns explicit and publish atomic versioned snapshots. **Acceptance:** migration is tested on representative data; historical bookings and quotes remain readable; rollback/forward recovery documented.

### Q17.5 — Domain intelligence implementation
Implement shared traveller/destination/experience/season/transport/rhythm/accommodation/commercial assessments in dependency order. Observe quality first, then ranking, then targeted construction. **Acceptance:** each domain passes contract and independent acceptance gates before broader influence.

### Q17.6 — Coordinator, validator and recommendation integration
Integrate bounded search, scheduling, pricing, validation, repair and ranking with shared contracts; remove redundant temporary logic when safe. **Acceptance:** end-to-end valid plans, structured conflicts, reproducible revisions and meaningful alternatives are demonstrated.

### Q17.7 — Shadow and baseline comparison
Run current and enhanced engines on identical compatible snapshots without customer-visible changes or supplier/payment side effects. Compare quality, feasibility, latency and regressions. **Acceptance:** independent evidence demonstrates improvement; unresolved regressions block rollout.

### Q17.8 — Website and operational integration
Use feature flags and stable adapters; preserve Kotiya 1 and existing booking flows until authorised transition. Expose customer states, explanations and staff verification tools. **Acceptance:** UI/API end-to-end tests, accessibility and operational workflows pass; no private costs exposed.

### Q17.9 — Controlled rollout and rollback
Progress from internal testing to shadow, limited pilot and approved release; monitor correctness, assistance, latency and commercial incidents. Define stop conditions, rollback and incident ownership. **Acceptance:** rollback is rehearsed; serious failures disable affected behaviour; no automatic production release from this specification.

### Q17.10 — Documentation and technical debt governance
Maintain architecture decisions, rule ownership, requirement traceability, data dictionaries, test reports, operational runbooks and migration notes. Temporary workarounds require owner, rationale, issue, tests and removal criteria. **Acceptance:** handover is reproducible; no permanent duplicated logic without documented justification and approval.

## Cross-stage implementation sequence
The stages above are design domains, not 13 sequential release projects. Implement in dependency-aware vertical slices.

| Work package | Scope | Exit gate |
|---|---|---|
| WP0 Baseline | Repository audit, original requirements mapping, frozen rules, current CI and benchmark | Reproducible baseline and gap register |
| WP1 Correctness | Runtime inputs, dates, structural validator, timelines, commitments, eligibility, missing travel, global budget | Regression and corruption tests pass |
| WP2 Shared foundation | Canonical contracts, evidence, snapshots, objective registry, tracing and cache dependencies | Contract and replay tests pass |
| WP3 Tourism intelligence | Traveller, destination, experience, season, transport and rhythm; observe then rank then construct | Independent expert improvement and no hard regression |
| WP4 Accommodation/commercial | Properties, rooms, vehicles, costs, quotes, availability and conditional booking integration | Financial, occupancy and sandbox gates pass |
| WP5 Coordinated optimisation | Candidate diversity, bounded repair, resilience, explanations and revision handling | Reference, integration and performance gates pass |
| WP6 Acceptance | Full expert suite, original 31 ready-trip comparisons, extended properties, security and stress | All original release criteria satisfied |
| WP7 Rollout | Feature flags, shadow, pilot, authorised release, monitoring and rollback | Owner sign-off and operational readiness |

WP1 and WP2 may be interleaved where correctness fixes require shared contracts. Independent validation is developed alongside every work package, not left until WP6.

## Audit-to-decision traceability (historical review; reproduce before fixing)
Previous review covered PR #125 at commit 71255d1cc926dcc98e7f32cd2b89c0a4be0873fb. CI was reported successful; local execution was not independently performed. The current branch may have changed. Paths below are relative to app/src/lib/kotiya unless stated otherwise.

| Audit finding | Earlier source | Decision / regression |
|---|---|---|
| Arrival month used for whole trip | profile/profile.ts; validate/rules.ts | Q06.2, Q12.2: cross-month and leap-day itinerary |
| Fixed-slot overlap not independently checked | schedule/days.ts | Q08.2, Q11.4, Q12.3: overlapping slots despite acceptable summed duration |
| Child suitability and age conflated | knowledge/types.ts kidsOk | Q05.5, Q12.4: under-12 unsuitable activity with age threshold met |
| Free-text provisional substitution accepted | plan.ts mustKept; validate/rules.ts | Q12.5: arbitrary text cannot satisfy mandatory occurrence |
| No global deterministic search budget | plan.ts | Q11.8, Q12.9: pathological request terminates with explicit truncation |
| Incomplete runtime input validation | profile/profile.ts | Q11.1, Q16.2: malformed dates, ages and contradictory commitments |
| Search completeness ignores beam pruning | routing/routes.ts | Q11.8: bounded/pruned search not labelled exhaustive |
| Train road-time accounting inconsistent | schedule/days.ts; rank/score.ts | Q07.1, Q07.5, Q12.3: road vs elapsed journey accounting |
| Route-family fallback stops before scheduling succeeds | routing/routes.ts | Q07.4, Q11.2: first family fails, next family feasible |
| Missing day count and route continuity checks | validate/rules.ts | Q12.2: corrupted 14-night candidate with five days |
| Unknown seasonal suitability defaults to 100 | rank/score.ts | Q06.9: unknown remains explicit |
| Hotel and commercial integration incomplete | schedule/days.ts; knowledge/load.ts | Q09.1–10, Q10.1–10: rooms, vehicles, pricing and availability |
| Missing road leg can become zero minutes | validate/rules.ts | Q07.2, Q12.3: missing directed connection cannot pass as zero |
| Slower option based on bases and driving only | rank/pick.ts | Q07.9, Q13.4: actual leisure and cumulative burden |
| Benchmarks only require an option | benchmarks.test.ts | Q16.6–8: exact duration, commitments, quality and independently feasible cases |
| Property coverage narrow, dates midmonth | plan.property.test.ts | Q16.4: multiple constraints, boundary dates and independent oracle |

## Acceptance and governance summary
- Original approved requirements remain authoritative, including at least 100 expert scenarios, average quality ≥8/10 with no dimension below 6/10, ≥95% exact-match on independently feasible benchmarks, standard 2-second and complex 5-second targets, progressive simulation from 1,000 to 100,000 profiles, independent hard-rule validation and controlled release.
- Proposed additional targets: all 400 ordered feeling combinations at contract level, at least 100 corruption scenarios, 500 boundary cases, 1,000 multi-commitment cases, 10,000 extended generated cases and risk-based expansion. These are starting test design targets, not executed results or substitutes for coverage analysis.
- Numerical scoring weights, stay guidance, evidence freshness windows, seasonal thresholds, margin policies and search beam parameters must be reconciled with approved rules and calibrated. Do not invent production values from illustrative examples.
- Catalogue research (including 21 commercial priorities, 99 en-route candidates and earlier regional/local research) is a verification backlog. Do not bulk publish unverified suppliers, prices, access or safety claims.
- No code change, new dependency, live payment, supplier booking or production rollout is authorised by this document alone. The owner delegated design recommendations, not operational actions or changes to frozen policies.

## Handover instruction
Claude: begin with WP0. Produce a repository-specific requirement/gap matrix and baseline report, then propose the smallest correctness-first implementation slice with failing tests and acceptance criteria. Use the original 207 requirements and individually approved Stage 01–04 decisions alongside this extension. Do not attempt a single large rewrite. Report what is implemented, what is tested, what remains unresolved and what requires owner approval after every slice.