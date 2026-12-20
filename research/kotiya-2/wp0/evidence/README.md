# Reproduction tests (WP0)

Scratch Vitest files that reproduce the defects in `../07-defects.md` on commit `71255d1`. They ran from `app/src/zz-scratch/` (they import `@/…` and `./helpers`). A failing test = the defect is present.

To run one: copy the file and `helpers.ts` to `app/src/zz-scratch/`, then `npx vitest run src/zz-scratch/<file>` in `app/`. Never commit them to `app/`. In WP1 each one becomes a permanent test in `app/src/lib/kotiya/regression/` before its fix.

`arch-*` = timing probes (architecture review); `panel-dump` = the 24 scenarios of the tourism panel.
