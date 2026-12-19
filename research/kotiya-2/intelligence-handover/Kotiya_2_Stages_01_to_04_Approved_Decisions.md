# Kotiya 2.0 — Approved decisions, Stages 01–04
MadeForSriLanka | 19 December 2026 | 39 decisions

This is a reconstructed engineering digest of the individually approved decisions in the planning conversation, not a verbatim transcript. Decision IDs are retained. Read alongside the original 207 requirements and Stage 05–17 extension. Frozen rules remain protected; proposed thresholds and illustrative taxonomies are not new binding policy. No implementation or test execution is implied.

## Stage 01 — Architecture and engineering principles

### Q01 — Progressive Hybrid Intelligence
Observe quality metrics without changing recommendations; then use calibrated metrics in ranking; finally improve construction where ranking cannot solve demonstrated issues. Essential feasibility, safety and commitments apply from the outset. Independent hard validation always applies.

### Q01.1 — Complete modular intelligence architecture with central coordination
Separate traveller, destination, experience, accommodation, transport, rhythm and commercial assessments from central construction/optimisation, independent validation, quality ranking and learning. Logical modules need not be services. Reuse existing components; typed contracts, pure functions, versioned knowledge, explainability and bounded computation.

### Q01.2 — Independent intelligence with controlled domain operations
Immutable planning snapshot → assess/propose → coordinator resolves conflicts and authorises operations → new candidate revision → independent validation. No shared mutation or recursive domain calls. Structured reasons, bounded repairs and isolated external adapters.

### Q01.3 — Layered constraints with adaptive scoring
Separate hard safety/feasibility, explicit commitments, conditional requirements, adaptive quality and commercial optimisation. Activated conditional requirements are binding. Soft scores cannot compensate for hard violations; no silent removal of commitments. Govern rule ownership, versions, rationale, dependencies and tests. Preserve approved driving/day limits and business policies.

### Q01.4 — Shared standards with domain-specific contracts
Canonical IDs, integer minutes/metres/money minor units, explicit currency, dates/time zones, age at travel, nights versus days, unknown distinct from zero or maximum. Narrow immutable typed inputs; standard findings/proposals/evidence envelope; runtime boundary validation. Pure assessments do not access DB or APIs directly.

### Q01.5 — Deterministic planning with configurable structured tracing and replay
Same inputs, knowledge, engine and configuration produce same semantic result. Stable ordering and tie breaks, deterministic operation budgets and separate emergency timeout. Capture live inputs. Summary, decision and detailed debug traces; privacy and retention; replayable failures and independent regression.

### Q01.6 — Hierarchical, diversity-aware bounded search with adaptive computation budgets and reference testing
Prefilter, diverse route skeleton search, night allocation, scheduling, intelligence, accommodation/commercial, validation/repair and up to three meaningful options. Early commercial feasibility; bounded revisits and global budget. Report truncation accurately. Compare against exhaustive small fixtures and wider reference searches. Calibrate beam widths; preserve approved performance targets.

### Q01.7 — Governed, versioned configuration layers with requirement traceability
Separate protected invariants, approved business policies, tunable parameters and tourism knowledge. Extend rule registry; schema/range/dependency checks, approval and rollback. Trace requirements to code, tests, expert scenarios and release. No autonomous production changes. Respect Dulan's frozen rules.

### Q01.8 — Specification-driven, test-first development with independent acceptance gates and risk-based testing
Define contracts and acceptance before tests and implementation. Unit, contract, property, integration, end-to-end, expert, corruption, mutation, performance and security testing. Tier local/PR/extended/release CI. Independent quality rubric, not internal score. Preserve original acceptance requirements; additional test volumes are proposed in the extension.

### Q01.9 — Architecture-guided incremental evolution with controlled migration and technical debt governance
Map retain/extend/refactor/replace. Protect approved functionality and existing bookings, not defects. Baseline/shadow on same snapshots without side effects. Extend/backfill/validate/transition/observe/retire data. Temporary workarounds require owner, rationale, issue, test and removal plan. Feature flags, pilot, rollback.

## Stage 02 — Data models and intelligence contracts

### Q02.1 — Five-layer contextual knowledge architecture
Authoritative facts; curated tourism intelligence; semantic relationships; derived contextual intelligence; versioned planning snapshots. Store stable facts and bounded expert guidance, calculate contextual results. PostgreSQL/Drizzle authoritative; validated immutable indexed snapshots; capture request-specific supplier inputs. No separate graph/vector database without demonstrated need. AI research optional, human verified; deterministic core.

### Q02.2 — Typed independent tourism entities with contextual planning roles and governed semantic relationships
Separate geography, experiences, accommodation, transport, commercial and contextual knowledge. Site ≠ experience ≠ variant ≠ supplier offer. Roles (base, excursion, en-route, gateway, anchor, relaxation) are contextual and may overlap. Typed relationships with allowed endpoints/direction/conditions; no generic relatedTo. Scenic transport experience is one shared occurrence with time/cost counted once. Stable IDs, no duplicate attractions under bases, detect invalid/cyclic mandatory dependencies.

### Q02.3 — Governed hybrid attribute intelligence
Separate evidence-based facts, bounded estimates, standardised anchored expert assessments and contextual derived scores. Controlled inheritance, domain schemas, explicit unknown and not-applicable states; avoid false precision and duplicate scoring.

### Q02.4 — Contextual spatial and temporal architecture
Date-aware planning, flexible scheduling windows, multimodal journey modelling and uncertainty-aware feasibility validation. Model actual access points and temporal dependencies, not just place names and aggregate durations.

### Q02.5 — Progressive multidimensional traveller representation
Group and individual awareness, governed inference, explicit commitments and versioned profiles. Collect progressively; preserve evidence, scope and authority.

### Q02.6 — Canonical progressively enriched itinerary representation
Typed candidate states, immutable revisions, controlled modifications, dependency-aware recalculation and independent validation. Distinguish provisional from validated and confirmed.

### Q02.7 — Evidence-governed risk-aware uncertainty intelligence
Attribute-level verification, contextual information requirements, controlled estimation and structured resolution. Critical unknowns cannot be treated as verified facts; surface necessary confirmation.

### Q02.8 — Governed incremental knowledge lifecycle
Immutable entity revisions, atomic versioned publication, risk-based approval, operational overlays, dependency-aware impact analysis and controlled rollback. Preserve historical snapshot reproducibility.

### Q02.9 — Snapshot-based contract-enforced knowledge access
Isolated domain interfaces, deterministic intelligence functions, governed external adapters, dependency-aware caching and layered data quality gates. Shared canonical snapshots; no domain-specific conflicting copies.

## Stage 03 — Traveller Intelligence

### Q03.1 — Multidimensional traveller motivation intelligence
Contextual hybrid holiday identities, evidence-governed inference, explicit preference precedence and shared personalised objectives. Distinguish feeling (what), motivation (why), style (how), identity (overall). Mixed/unknown identities allowed, phase-specific objectives. Explicit evidence wins; no compulsory extra identity selection, stereotypes or duplicate scoring. Illustrative motivations include discovery, restoration, adventure, connection, culture and celebration.

### Q03.2 — Contextual multidimensional feeling fulfilment intelligence
Eight feelings: Wildlife, Beaches, Temples & Kings, Tea Hills, Adventure, Local Life, Ayurveda, Coastal Living. Up to three ordered priorities 1/.6/.4, not night percentages. Assess relevance, depth, quality, variety and contextual suitability. Preserve first-choice rules. Contextual signature/supporting/local hierarchy; diminishing returns with specialist exceptions. Optional opportunities not guaranteed fulfilment. Beaches distinct from extended coastal lifestyle. Test all 400 ordered combinations at appropriate layers.

### Q03.3 — Governed progressive preference intelligence
Evidence-based inference, independent strength and certainty, scoped preferences, reversible profile evolution, controlled AI-assisted interpretation and dependency-aware refinement. Explicit commitment/correction wins over inferred preferences. Scope by person/group/trip/category/phase; removing an occurrence does not imply category dislike. Capture accepted AI interpretation for deterministic replay; no sensitive inference, duplicate evidence or cycles.

### Q03.4 — Hierarchical group and individual traveller intelligence
Progressive profiling, collective/individual fulfilment, governed subgroups, flexible participation, resource-aware parallel experiences and independent eligibility validation. Shared default where suitable; hard individual restrictions cannot average away. Parallel activities require participant/resource allocation, supervision and rejoin feasibility. Children under 12 only activities suitable for kids AND age eligible, subject to frozen policy. No age stereotypes. Bounded subgroup search; no exhaustive subsets. Commercial module owns room/vehicle costs.

### Q03.5 — Multidimensional contextual capability, accessibility and comfort intelligence
Functional requirements separate from willingness, eligibility and pace. Match individual capabilities to distance, terrain, stairs, elevation, exposure, heat, rest, toilets, assistance and exit options. Verify end-to-end accessible chain, not a single flag. Assess cumulative demand/recovery; no invented medical thresholds. Unknown safety-critical facts require verification.

### Q03.6 — Multidimensional contextual travel pace and behavioural intelligence
Governed pace presets, independent movement/activity preferences, phase-specific objectives, protected leisure, cumulative travel burden and independently validated pace fulfilment. Fewer bases alone does not establish slower pace.

### Q03.7 — Progressive traveller familiarity and contextual discovery intelligence
Multidimensional travel history, iconic awareness, governed novelty, explicit revisit preferences, exploration depth, specialist repeatability and individual-aware discovery optimisation. Returning visitors may deliberately revisit favourites.

### Q03.8 — Multidimensional contextual traveller budget and value intelligence
Progressive budget profiling, explicit financial commitments, scoped spending preferences, selective luxury, marginal value, controlled budget reallocation, transparent price uncertainty and independent commercial suitability validation.

### Q03.9 — Governed contextual traveller negotiation intelligence
Layered commitment authority, structured conflict detection, minimal-impact resolution, objective-preserving substitutions, targeted clarification, scoped delegation, explicit revision authorisation and independently validated bounded conflict resolution. No silent relaxation of binding commitments.

### Q03.10 — Unified modular Traveller Intelligence
Canonical objective synthesis, evidence/commitment precedence, non-duplicative scoring, scoped multi-objective optimisation, dependency-aware recalculation, deterministic coordination and independent cross-intelligence acceptance. Objective registry with IDs, owner, scope, measurement, aggregation and evidence. Separate priority, authority, confidence, applicability and fulfilment. Acyclic synthesis; coordinator owns bounded iteration. Blind baseline comparisons, ablation and metamorphic tests; no unsupported confirmation.

## Stage 04 — Destination Intelligence

### Q04.1 — Multidimensional contextual destination identity and character intelligence
Independent factual and experiential representations, governed expert assessments, spatial/temporal awareness, derived capabilities, personalised suitability, non-duplicative fulfilment and independently validated knowledge-driven extensibility. Distinguish identity, evolving character, capability and suitability. Capabilities progress from theoretical to operational, eligible, accessible, temporal, commercial and realised. Derive experience potential without double scoring actual experiences; independent atmosphere benefits allowed.

### Q04.2 — Hybrid hierarchical and contextual geographical intelligence
Canonical spatial entities, overlapping tourism regions, governed relationships, micro-destinations, curated and dynamic exploration clusters, network accessibility, bounded geographical search and knowledge-driven extensibility. Distinguish administrative geography, tourism regions, themes and catchments/corridors. Actual access points; compare base versus relocation burden; en-route incremental detour. Curated clusters guide not constrain. OSM/OSRM/MapLibre; PostGIS not mandated. Missing route not zero; mandatory stops not silently pruned.

### Q04.3 — Contextual multi-role destination intelligence
Dynamic accommodation bases, signature anchors, excursions, en-route classification, extended stays, comparative relocation assessment and independently validated role feasibility. Compare total travel burden, experience, accommodation, cost and rhythm. Shared role contracts and bounded base selection.

### Q04.4 — Contextual multidimensional destination suitability intelligence
Personalised objective alignment, feasibility-aware matching, complementary holiday contribution, evidence-governed uncertainty, adaptive prioritisation and independent acceptance. Consider feelings, motivation, preferences, experience depth, season, access, comfort, pace and budget; preserve commitments; unknown not high suitability.

### Q04.5 — Contextual iconic and hidden discovery intelligence
Independent recognition/authenticity, traveller familiarity, meaningful novelty, complementary selection, verified discovery readiness and independently tested quality. Popularity not quality; obscurity not authenticity. Avoid needless detours; verify safety, access and readiness.

### Q04.6 — Contextual destination depth and adaptive stay duration intelligence
Governed stay guidance, usable-time assessment, experience fulfilment, protected leisure, marginal stay value, comparative night allocation and independent duration optimisation. Min/ideal/max guidance not rigid; arrival/departure usable time, excursions, accommodation, diminishing returns and opportunity cost. Rest, wellness and coastal living valid reasons to stay.

### Q04.7 — Contextual destination relationship intelligence
Governed semantic relationships, dynamic complementarity, redundancy awareness, objective-preserving substitution, sequence compatibility, bounded combination search and independently validated commitment preservation. Avoid manually enumerating all pairs; no mandatory substitution without consent.

### Q04.8 — Multidimensional contextual destination atmosphere and lifestyle intelligence
Micro-destination awareness, temporal variability, everyday living suitability, environmental comfort, authentic local immersion, extended-stay assessment and independently validated traveller alignment. Assess atmosphere, markets, cafés, cuisine, community, walkability, connectivity, essentials, healthcare access, noise, crowds and climate where relevant. Evidence-based attributes and shared functions; Weligama, Hiriketiya and Tangalle need not offer identical lifestyles.

### Q04.9 — Evidence-governed destination knowledge intelligence
Multidimensional coverage, contextual planning readiness, attribute-level verification, source reliability, freshness, structured uncertainty, prioritised maintenance and independent data quality validation. Role-specific completeness; distinguish researched, provisional, verified and unavailable. Missing evidence is not low intrinsic quality, but critical gaps prevent unsupported confirmed recommendations. Reuse Q02.8 lifecycle.

### Q04.10 — Unified modular Destination Intelligence
Canonical geographical knowledge, coordinated contextual assessments, non-duplicative objective contributions, dependency-aware recalculation, bounded optimisation, knowledge-driven extensibility and independent cross-intelligence acceptance. Unit, integration, property, geographical reference, performance and regression tests; independent tourism expert and driver-guide assessments.

## Acceptance and unresolved details
All 39 decisions are approved at design level. Exact schemas, directory structure, numerical calibrations, expert rubrics and data verification require repository reconciliation and implementation planning. Use original requirements for binding numerical gates. Stage 05.1 is individually approved and included in the separate Stage 05–17 document; do not count it twice.