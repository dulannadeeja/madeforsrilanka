# Kotiya 2.0 — Function-by-function review decisions

## R01.01 — Explicit travel pace and default relocation optimisation
Date: 2026-12-31
Status: Gihan approved; reconcile with Dulan's earlier approved mapping before implementation. No source change authorised by this record.
Reviewed baseline: PR #148, ad92c26.

Decision: Replace the customer-facing "Fewer hotel changes" preference with an explicit Relaxed / Balanced / Active travel pace question. Default to Relaxed for families with young children and slow travellers, Balanced otherwise; allow explicit customer override. Keep easy walking and no hard climbs independent. Reuse existing pace presets initially (target drive 180/240/300 minutes, planned day 360/480/600 minutes); retain hard limits and eligibility. Minimise unnecessary accommodation relocations for every pace by default, not simply number of hotels. Compare actual costs, total road time, packing/check-in/out, usable experience time and comfort; allow relocation when it improves overall suitability or feasibility. Do not assume fewer hotels always costs less.

Evidence: app/src/lib/kotiya/serve/from-planner.ts lines 26–43 maps fewer to relaxed; app/src/lib/planner.ts Pace/PACES; profile/profile.ts; rules/soft.ts; nights/split.ts; schedule/days.ts; rank/score.ts.

Integration: map to existing traveller pace, destination role/stay, transport, rhythm and commercial requirements (Q03.6, Q04.3, Q04.6 and relevant original decisions). Update questionnaire, adapter, profile, route/night/ranking objective ownership, scheduling and pricing. Preserve legacy saved answers with version-aware migration; avoid double counting relocation and pace. Keep current approved hard constraints. Confirm precise young-child default threshold against existing policy, not a new age restriction. Acceptance: explicit pace overrides default; active travellers can have few bases and full days; relaxed travellers can relocate when beneficial; walking restrictions remain binding; compare total trip costs and travel burden; legacy replay and golden changes reviewed. No new numeric relocation weights approved. Claude to reconcile and plan, not silently override Dulan's frozen rules.
