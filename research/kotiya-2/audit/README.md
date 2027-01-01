# KEALA — Kotiya Engine Architecture & Logic Audit
Started 2027-01-02. Scope approved by Gihan (KEALA-D001 in root decisions.md).
## Baseline
Repository dulannadeeja/madeforsrilanka; source snapshot development commit 362e17d148364472eb92b1b5f984b276e34ad70c. Audit branch audit/kotiya-engine. Snapshot is provisional until version and integration boundaries are verified. Never silently rebase evidence.
## Governance
Read root HANDOVER.md, AGENTS.md, app/AGENTS.md, decisions.md, website/product-truth.md, existing research/kotiya-2/master-discussion-2026-12-18.md and traceability.md as relevant. Existing authority wins; distinguish historical documentation from code. Preserve Kotiya 1 freeze. Gihan approves audit decisions; do not infer authority to change rules reserved for Dulan. No source, data, production, test-baseline or deployment changes during investigation. No automatic merge.
## Roles
A00 supervisor: scope, sequence, final checks; A01 investigator: actual source; A02 dependencies: callers, contracts and side effects; A03 business: sellable group tours and operational value; A04 research: alternatives including keep/remove; A05 QA: test evidence and regressions; A06 independent reviewer: challenge findings; A07 knowledge: documentation only. These are role specifications, not a claim of autonomous agents running. Use existing supervisor skill when executing in Claude Code.
## Workflow
Baseline -> architecture/entry points -> end-to-end trace -> contracts/data -> module reviews -> function reviews -> cross-engine validation -> implementation plan -> separately approved implementation. Review one bounded decision at a time. Record unrelated discoveries in backlog; do not expand scope mid-review. Evidence must include commit, file, symbol and line range. Distinguish observation, hypothesis, verified defect and proposed improvement. Compare keep, improve, replace and remove where applicable; describe value, risks, affected modules, tests and effort. Independent review before recommending changes. Record human decisions in root decisions.md with IDs; use audit notes for evidence and checkpoint. Do not change approved rules without explicit authorized approval. Rejected/deferred/superseded decisions remain visible.
## Business invariants to verify against approved decisions
Sellable and operationally feasible private tours; group-first planning; fewer unnecessary hotel changes; genuine personalization; pace and seasonal suitability; hard constraints and honest alternatives; commercial viability; no gratuitous complexity. Existing decisions win if conflict is discovered.
## Checkpoint
Phase 00: repository and source snapshot identified; existing governance and core directory inspected; D001 scope approved and recorded. Existing planTrips orchestration inspected partially. No tests run; no independent agents spawned. Next: verify runtime entry points, version, legacy coexistence, pricing/quote boundary, and CI evidence; then reconcile decision history and baseline checks before module deep dives.
## Findings backlog
KEALA-F001: legacy freeze documented 2026-12-15; verify current runtime boundaries, do not assume old handover describes current deployment.
## Resume
Read this file and decisions.md; confirm snapshot; verify branch drift; resume checkpoint. Do not treat this document as a new source of product rules.
