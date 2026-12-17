# Coastal Living: design ideas from Mobbin (2026-12-17)

**Dulan picked ideas 1, 2, 3, 5 and 7 for Phase 6 (2026-12-17, decisions.md).** Ideas 4, 6 and 8 are not planned. Ideas go into `website/DESIGN.md` only after Dulan picks them (Phase 6).
Background: decisions.md 2026-12-17 point 4 adds a Coastal Living tile (8 tiles). Point 6 allows transfer-only coastal stays.

| # | Idea | Where | Mobbin examples | Data it needs |
|---|------|-------|-----------------|---------------|
| 1 | **Coastal Living tile**: photo tile, dream line "Wake up to the sea every day", plain line "Slow beach stays". Kotiya wears her sunglasses. | "What calls you?" (home and planner) | [corner photo tiles](https://mobbin.com/screens/91311eb5-1f1a-493b-954e-783657022d79), [Hypelist tiles with tick](https://mobbin.com/screens/e23f5e83-d0e8-4d73-a17a-d5a37ac7f68e) | none (tile already decided) |
| 2 | **"Which coast fits your month?"** Two rows on the month ribbon: South and west coast, East coast. Good months light up lime. | Coastal Living page, planner after a month is picked | [Vrbo best time to go](https://mobbin.com/screens/ce08a596-7ec6-4f26-ad60-0954e26db7cd), [Weather monthly bars](https://mobbin.com/screens/6297b744-f5e4-4b46-95f8-d0377528faf1) | `location_months` scores (Phase 2, sample) |
| 3 | **Beach town rows**: photo, town name, 3 feeling words. Example: Mirissa "whales · beach nights · sunsets"; Tangalle "quiet · long beach · turtles"; Arugam Bay "surf · Jun–Sep". | Coastal Living page | [Vrbo by-interest list](https://mobbin.com/screens/050ba709-be4d-4dd1-a113-261a5cfe2303), [Vrbo explore](https://mobbin.com/screens/70f2ef64-4d77-4f33-95ab-457e2e5bc399) | stop tags (Phase 2) |
| 4 | **"What kind of coast?" chips** after the tile: Surf, Calm swim, Whales, Quiet villa, Beach nights. Icon + word, 44 px. | Planner, only when Coastal Living is picked | [Airbnb experience type chips](https://mobbin.com/screens/253a91b0-4f9f-4d89-9e02-50b057d5a5ae), [Vrbo interest pills](https://mobbin.com/screens/bd439366-7d4f-4488-a62b-7299e240a91e) | thing tags. **Note:** a beach-style chip row was replaced by the tile on 2026-12-17. This needs a new decision. |
| 5 | **Nights stepper on the beach stay**: "− 4 nights +", with Kotiya's line when the trip gets too long or short. | Built trip page | [Polarsteps stay stepper](https://mobbin.com/screens/7d82535f-2706-4a97-8a17-e88c7def3bc8) | min / max nights per stop (Phase 2) |
| 6 | **"A slow day by the sea"**: a short day timeline: morning swim, free afternoon, one add-on (for example whale watching). It shows free time as part of the plan. | Trip day view, Relaxed pace | (our own day view) | scheduler free time (Phase 3) |
| 7 | **Stay picker, editorial style**: big photo, name, place, "from USD X a night" (SAMPLE), plus 2 other choices. | Built trip page, hotel choice | [KOBU hotel grid](https://mobbin.com/sites/sections/3cfe935a-4543-4397-b4f5-82128a07251e), [KOBU villas](https://mobbin.com/sites/sections/4226456d-e845-483a-ad1b-305a93fe7d36) | hotels and rates (Phase 4, sample) |
| 8 | **Small label on trip cards**: "Coastal living" on trips with 4+ beach nights. | Kotiya's picks, ready trips | [Expedia "Coastal charm" label](https://mobbin.com/screens/fc0b400c-78b6-4702-9a97-46d9ca7c134e) | beach nights count |

## Rules to keep

- No ratings, stars, "guest favourite" or "best beach" labels (many Mobbin examples have them; we can't use them).
- Hotel photos and prices are SAMPLES until real data comes.
- Text at least 14 px, buttons at least 44 px, phone widths 320 and 390 px.
- Our colours (lime, stone, ink), not the colours in the examples.
