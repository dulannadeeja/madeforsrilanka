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
