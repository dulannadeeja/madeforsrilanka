# Kotiya 2.0 — Function-by-function review decisions

## R01.01 — Explicit travel pace and default relocation optimisation
Date: 2026-12-31
Status: Gihan approved; reconcile with Dulan's earlier approved mapping before implementation. No source change authorised by this record.
Reviewed baseline: PR #148, ad92c26.

Decision: Replace the customer-facing "Fewer hotel changes" preference with an explicit Relaxed / Balanced / Active travel pace question. Default to Relaxed for families with young children and slow travellers, Balanced otherwise; allow explicit customer override. Keep easy walking and no hard climbs independent. Reuse existing pace presets initially (target drive 180/240/300 minutes, planned day 360/480/600 minutes); retain hard limits and eligibility. Minimise unnecessary accommodation relocations for every pace by default, not simply number of hotels. Compare actual costs, total road time, packing/check-in/out, usable experience time and comfort; allow relocation when it improves overall suitability or feasibility. Do not assume fewer hotels always costs less.

Evidence: app/src/lib/kotiya/serve/from-planner.ts lines 26–43 maps fewer to relaxed; app/src/lib/planner.ts Pace/PACES; profile/profile.ts; rules/soft.ts; nights/split.ts; schedule/days.ts; rank/score.ts.

Integration: map to existing traveller pace, destination role/stay, transport, rhythm and commercial requirements (Q03.6, Q04.3, Q04.6 and relevant original decisions). Update questionnaire, adapter, profile, route/night/ranking objective ownership, scheduling and pricing. Preserve legacy saved answers with version-aware migration; avoid double counting relocation and pace. Keep current approved hard constraints. Confirm precise young-child default threshold against existing policy, not a new age restriction. Acceptance: explicit pace overrides default; active travellers can have few bases and full days; relaxed travellers can relocate when beneficial; walking restrictions remain binding; compare total trip costs and travel burden; legacy replay and golden changes reviewed. No new numeric relocation weights approved. Claude to reconcile and plan, not silently override Dulan's frozen rules.

## R01.02 — Meaningful interest fulfilment independent of accommodation role
Date: 2026-12-31
Status: Gihan approved; Dulan's existing first-choice overnight rule must be reconciled before implementation.
Reviewed baseline: PR #148, ad92c26.

Decision: Preserve ordered feeling weights 1.0/0.6/0.4 and the currently approved first-feeling ranking multiplier. Permit first and other feelings to be meaningfully fulfilled via overnight stays, feasible excursions or en-route experiences when equivalent or better for the traveller; no automatic overnight requirement solely for a feeling. Prefer stays where immersion, operational timing, travel burden or experience quality warrants them. Distinguish actual planned meaningful wildlife, historical/cultural, tea/hill, beach, coastal lifestyle, adventure, local life and Ayurveda fulfilment. Beaches need usable beach time; Coastal Living needs extended lifestyle immersion. Do not count token visits or optional unscheduled experiences as equivalent. Preserve must-do precedence, eligibility, date feasibility, pace, explicit requested stays and transparent unresolved reasons. No numeric fulfilment thresholds approved yet.

Evidence: profile/profile.ts 110–115; rank/score.ts 69–73, 101–148; validate/rules.ts 238–267 and firstTileStop rule; planner/policy.ts narrowFirst/keepsFirst; planner/pace.ts thin; rank/objectives.ts documents Dulan's 2026-12-31 decision to keep the first-feeling multiplier.

Integration: reconcile Q03.2, Q04.3, Q04.6, Q05 and A05 with original first-choice rules. Update route generation, night allocation, schedule, validation, repair, ranking, evidence/explanations, alternative selection, commercial comparisons and regression tests together. Use one canonical fulfilment contract with independently checked evidence; preserve search honesty. Acceptance: equivalent feasible excursion can avoid a relocation; superficial temple visit cannot fulfil history-first; beach overnight without usable time cannot automatically imply fulfilment; genuine extended coastal stay remains distinct; long or early safari may require a base; must-do conflicts and requested stays retain existing authority; compare old/new scenarios and performance. Claude to integrate into existing work packages after owner reconciliation; no source changes made.

## R01.03 — Quality and contextual contribution over experience quantity
Date: 2026-12-31
Status: Gihan approved; reconcile with existing approved experience intelligence and frozen rules before implementation.
Reviewed baseline: PR #148, ad92c26.

Decision: Measure meaningful interest fulfilment through relevance, experiential quality, distinctiveness, depth/immersion, contextual suitability and time/effort trade-offs, rather than primarily activity counts or number of matching days. Keep coverage as a supporting signal. Use a contextual hierarchy (signature/route anchor, supporting, complementary, optional discovery); the same experience may play different roles for different travellers. Human-reviewed knowledge, explicit unknowns, deterministic assessments, no runtime AI. Popularity and iconic status are not substitutes for quality. Optional unscheduled experiences do not count as fulfilled commitments. Do not approve numeric weights or subjective scores without evidence and comparative testing.

Evidence: routing/routes.ts nearThings 150–178 and interestAreas 187–218; nights/split.ts baseValue/nightValue 29–56; schedule/days.ts thingValue 89–100 and fillByValue 645–665; rank/score.ts interest/shares 101–148; knowledge/types.ts KThing. Current early aggregate values and final counts can favour catalogue density; illustrative risk, not a reproduced itinerary.

Integration: extend existing Q03.2, Q04.4, Q05.1 and Stage 05 experience hierarchy, Stage 08 rhythm, Stage 13 quality and A01–A03 rather than create competing scoring modules. Align route pre-score, night opportunity, scheduler marginal contribution, final objective ownership, explanations, commercial value and expert knowledge/admin. Preserve eligibility, season, explicit must-dos, requested stays, first-feeling priority, R01.01–02 and Dulan's frozen policies. Avoid duplicate rewards for same experience, variant, duration, relevance, quality or season. Acceptance: expert comparison of deep vs superficial history itineraries; catalogue expansion with redundant low-value items must not distort route choice; specialist repeats with distinct contribution allowed; no forced filling of leisure; missing quality evidence handled explicitly; deterministic and bounded; compare golden answers, runtime and expert quality. No implementation changes or benchmarks performed.

## R01.04 — Progressive returning-traveller familiarity intelligence
Date: 2026-12-31
Status: Gihan approved option B; reconcile Dulan's existing approved returning-traveller penalty before implementation.
Reviewed baseline: PR #148, ad92c26.

Decision: Keep a simple previous-visit question; offer optional familiar destination/region selection and novelty preference (discover new places, mix familiar/new, revisit favourites). Distinguish destination familiarity from experience familiarity; do not assume particular places were visited when history is unknown. Replace blanket popular-stop penalty with contextual novelty contribution, respecting explicit revisit wishes, interests, must-dos and feasibility. Familiar places may provide new experiences. Use stable knowledge IDs, progressive optional inputs and version-aware legacy answers; no exact numeric weights approved.

Evidence: profile/profile.ts been boolean; serve/from-planner.ts 42–43; planner.ts SPECIALS; rank/score.ts 26–27 and 75; rules/soft.ts 99–107 (0.6 multiplier when at least three bases from sigiriya/kandy/ella/galle, Dulan 2026-12-17 Q6). No direct familiarity logic found in routes.ts or schedule/days.ts at reviewed baseline.

Integration: extend Q03.7 and Q04.5, route generation, experience selection, ranking/objective ownership, explanations, saved answer migration and tests. Preserve deterministic planning, explicit commitments, R01.01–03, safety and approved rules. Acceptance: returning visitor with south-coast-only history can see cultural triangle; classic-tour returner seeking novelty can discover other regions; revisiting Ella can offer genuinely new experiences; unknown history does not fabricate visited places; first-time travellers unaffected except intended shared improvements; compare golden answers, expert quality and runtime. No implementation or runtime benchmark performed.

## R01.05 — Group-level planning and commercial simplicity
Date: 2026-12-31
Status: Gihan approved group-level scope; reconcile earlier Q03.4 subgroup proposal with this decision.
Reviewed baseline: PR #148, ad92c26.

Decision: Do not introduce individual traveller profiles, participant-specific itineraries or automated subgroup/parallel scheduling. Plan one personalized, commercially sellable holiday for the whole group. Preserve individual child ages as existing factual inputs for eligibility and pricing; enforce minimum age and group walking needs for shared activities. No additional questionnaire complexity for individual preferences. Any exceptional split activity is outside automatic planner scope and can be handled manually if the business chooses. This supersedes the proposed subgroup expansion for current scope, not existing safety or frozen owner rules.

Product principle for subsequent reviews: the ultimate purpose is to generate personalized tour plans that can be sold. Evaluate improvements by customer value, operational feasibility, commercial viability, simplicity, implementation and maintenance cost, and cross-engine impact. Do not add complexity merely for theoretical personalization. Prefer existing capabilities and practical solutions; defer low-value features.

Separate source-level defect: serve/thing-rank.ts pickRanked (37–60) filters kidsFine but does not independently enforce minimum age as schedule/days.ts suitable (108–120) does. Reproduce and align suggestion eligibility with scheduler/independent validator while retaining Dulan's approved kids policy. Test under-12 kids=true but below minimum age, older children below minimum age, valid ages, walking restrictions, and legacy behavior. Do not weaken independent validation. No code changes or runtime tests performed.

## R01.06 — Unknown physical difficulty is not confirmed easy
Date: 2026-12-31
Status: Gihan approved option B; reconcile Dulan's 2026-12-29 unknown-as-easy rule before implementation.
Reviewed baseline: PR #148, ad92c26.

Decision: Retain Easy/Moderate/Hard and existing group-level walking preferences. Unknown difficulty requires confirmation for travellers with walking restrictions; do not present unknown difficulty as verified suitable or sell it as a confirmed inclusion for a restricted group. Prefer verified suitable alternatives; if necessary show pending confirmation separately with an honest explanation. Unrestricted groups may consider unknown effort subject to ordinary eligibility, safety and booking checks. No additional questionnaire, individual profiles or complex capability model. Preserve R01.05 commercial simplicity and independent validation.

Evidence: knowledge/types.ts KThing.effort nullable; schedule/days.ts suitable 108–120; serve/thing-rank.ts tooHard and pickRanked 42–60; validate/rules.ts noHardClimbs 900–912 explicitly treats null as easy under Dulan's prior decision. Align suggestions, scheduling, repair, independent validator, booking confirmation and knowledge completeness. Acceptance: null difficulty with easy/noclimb not confirmed eligible; known easy passes; moderate/hard existing rules unchanged; unrestricted null handled under normal policy; requested unknown activity transparently unresolved/pending rather than silently dropped; verified alternative where feasible; legacy replay preserved. No source changes or runtime tests.
