# Final strict review: our trips and the recommendation engine

Built with Dulan on 2026-12-10. Run it as the **supervisor** (`.claude/skills/supervisor/`): the top model runs the team, gives each job to the agent below, checks their work and writes the final report.

Dulan's choices (2026-12-10):

| Question | Answer |
| --- | --- |
| What does the team do with findings? | **Report only.** No code, trip, price or text changes. Dulan decides each fix later, one at a time. |
| How many tourist types? | **50** |
| Competitors | **The top 10** that the agent finds |
| Models | **Mixed:** Sonnet researches and runs the tourists; the top model (Opus) checks trips and gives the verdict |
| Where does the report go? | `research/final-review/report.md`, in its own pull request into `development` |

---

## Shared brief (give this to every agent)

You are part of a team doing a **final, very strict review** of MadeForSriLanka before it sells to real guests. MadeForSriLanka sells **private round trips in Sri Lanka**: one car (or 4×4 / van) with one driver-guide, real prices online. It does not sell Maldives packages, flights or small-group tours.

Be strict. "Good enough" is a fail. Look for what a real guest would miss, hate or not believe. Praise only what you can prove.

**What we sell (read these first)**

| What | Where |
| --- | --- |
| Every rule and decision, dated (highest truth) | `decisions.md` |
| What the site does today | `website/product-truth.md` |
| The 24 listed trips: name, nights, stops, day by day, included things, add-ons, who for, season | `app/src/db/seed/mockup-data.json` (`TRIPS`, `TDAYS`, `STOPS`/`CINC`/`CADDS` for The Classic, `TG` = who for, `TFT` + `FT` = season) |
| The 102 things to do (feeling tags, months, effort, time, price) | `mockup-data.json` (`EXP`), `app/src/db/seed/things-new.json` |
| Add-ons on trip days | `app/src/db/seed/trip-addons.json` |
| Months each thing runs | `app/src/db/seed/xsea.json` |
| Drive times between the 15 stops | `app/src/db/seed/roads.json` |
| Popularity (0–100) | `app/src/db/seed/popularity.json` |
| Ticket prices (samples) | `app/src/db/seed/ticket-prices.json` |
| The recommendation engine (home "Plan your kind of trip") | `app/src/lib/match.ts` (`rankTrips`, `matchTrips`, `fixedBest`, `tripAllowed`, `groupCalm`) |
| Kotiya's planner (`/plan`) | `app/src/lib/planner.ts` (`chooseTrip`, `alsoTrips`, `thingsFor`, `SPECIALS`, `NEEDS`) |
| Long days and day load | `app/src/lib/trips/day-load.ts` |
| Seasons | `app/src/lib/seasons.ts` |
| How the engine is described | `app/AGENTS.md` (home/PlanKind and planner/ paragraphs), `website/DESIGN.md` |

**Earlier research: build on it, don't repeat it.** Say where you agree or disagree, and what changed since.

| File | What |
| --- | --- |
| `research/expert-audit-report.md` | 3-expert audit (2026-11-29) |
| `research/competitor-packages.md` | Competitor trip shapes and prices (2026-11-30) |
| `research/benchmark/` | Our engine vs competitor packages (2026-12-06) |
| `research/gaps/` | Gaps study and draft trips (2026-12-05) |
| `research/things-to-do/` | Things-to-do research and popularity |
| `research/package-plan.md` | How the trip list was planned |

**How to run the engine yourself**
- Quick: copy the data set-up at the top of `app/src/lib/planner.test.ts` (the `trips`, `M` and `things` objects) into a throwaway test file in `app/src/lib/zz-*.test.ts`, call `matchTrips(...)` (home) and `chooseTrip(...)` / `alsoTrips(...)` (planner), write results to the scratchpad, then **delete the file**. Run with `npx vitest run <file>` inside `app/`.
- Real site: `npm run build`, then `npx next start -p 3123` in `app/`, then use Playwright on `/` ("Plan your kind of trip") and `/plan` at 390 px and 1280 px.
- Note: the engine tests use the 18 things to do in `EXP`. The live site has 102. Say when this could change a result.

**Rules you must follow**
- **Never invent data.** Every travel fact needs a source: a web page with its link, or one of our files with its path. Mark anything you could not check as "not checked".
- **No guesses about guests.** Tourist numbers and habits come from sources (SLTDA statistics, tourism boards, surveys, booking sites). Give the link and the year.
- **Change nothing** in the repository except your own output file. No code, trips, prices or text.
- Competitors may be **named in the report only**, never on the website.
- Never name car models. Say "car", "4×4" or "van".
- Write in **simple English**: short sentences, tables, one idea per line. Dulan reads English as a second language.
- You are an AI, not a real Sri Lankan guide. Say so where it matters. The final "best in Sri Lanka" must be confirmed by Dulan or a real guide.

**What every agent gives back** (Markdown, in `research/final-review/`)
1. A table of findings: **#, finding, proof (link or file:line), how bad (Must fix / Should fix / Nice), what to do**.
2. What is already strong (with proof), so we don't break it.
3. Open questions for Dulan, each with a recommended answer.
4. Sources, with links and dates.

---

## Agent 1: Local expert guide, the gaps (Sonnet researches, Opus checks)

Output: `research/final-review/1-gaps.md`

Find the gaps between **what tourists expect**, **what Sri Lanka really has** and **what we offer**.

1. **What tourists expect:** from sources, list the top interests and "must do" moments of visitors to Sri Lanka, by main home country (UK, Germany, Netherlands, India, Australia, others in the latest SLTDA numbers). Include the boring needs too: airport times, rest days, rain plans, food, kids, older guests, safety, toilets on long drives.
2. **What Sri Lanka has:** the places, experiences and seasons a strong local guide would offer: wildlife (parks, whales, birds), beaches by coast and season, culture and temples, tea hills and trains, adventure, food and village life, Ayurveda and wellness, festivals, pilgrimage (Buddhist, Hindu, Ramayana), surf, diving, and the north and east.
3. **What we offer:** map each item to our trips and things to do (files above).
4. A table of **must-have gaps**: what a guest would expect and can't get from us, how many guests it matters to (with a source), and which trip or thing to do would fill it.
5. Also mark the opposite: things we sell that guests rarely want.

## Agent 2: Trip checker, one trip at a time (Opus)

Output: `research/final-review/2-trips.md`

Check all 24 listed trips **one by one**. For each trip give a short table:

| Check | How |
| --- | --- |
| **Best of the best?** | Would a top local guide build it this way? Better stops, order or highlights? |
| **Practical?** | Drive times from `roads.json`, day load from `day-load.ts` (over 10 h a day or 6 h of driving is too long), hotel changes, first and last day near the airport, rest days, early starts. |
| **Season** | Is it sold in the right months for its coast and parks? Any thing closed in its best months? |
| **Who for** | Does `TG` (who for) match the days? E.g. hard climbs on a family trip. |
| **Price sense** | Do nights and included things match the price, compared with the competitors from Agent 4? |
| **Verdict** | Keep / Fix (what) / Replace / Remove |

Then judge the set as a whole: does the list of 24 cover every main interest from Agent 1? Overlaps (two trips that are nearly the same)? Missing lengths (e.g. no good 7-night trip for a group)?

## Agent 3: Tourist panel, 50 tourist types (Sonnet runs, Opus judges)

Output: `research/final-review/3-tourists.md`

1. **Define 50 tourist types** from sources (SLTDA arrivals by country and month, plus surveys). Spread them over home countries, all 6 groups (Friends, Couples, Honeymooners, Families with ages, Slow and easy, Solo), budgets (Simple, Boutique, Luxury), months (every month at least twice), nights (4–21) and interests. Give each a name, a short line and the source behind it. List them in a table first.
2. **Run each one** through home (`matchTrips`) and the planner (`chooseTrip`, `alsoTrips`, `thingsFor`) with the answers that tourist would give. Check at least 10 of them on the real site too (Playwright).
3. For each tourist judge strictly:
   - Did they get **our best trip** for them? If not, which trip should it be and why?
   - Are the **things to do** offered the best ones for them and that month?
   - Anything wrong for them: closed in their month, too hard, too far, wrong coast, too many hotel changes, a price that looks wrong?
   - Would this tourist book? Yes / Maybe / No, and why.
4. Sum up: how many got the best trip, the most common mistakes, and which engine rule causes each one (`match.ts` / `planner.ts` with line).

## Agent 4: Competitor scout, top 10 (Sonnet)

Output: `research/final-review/4-competitors.md`

1. Find the **10 most visible sellers of private Sri Lanka round trips with a driver-guide**, from what a tourist in the UK, Germany and the Netherlands finds on Google (e.g. "private Sri Lanka tour with driver", "Sri Lanka Rundreise privat mit Fahrer", "Sri Lanka rondreis privé chauffeur"). Say how you chose them. Build on `research/competitor-packages.md`.
2. For each: their best-selling trip shapes, nights, prices (land only unless marked; date and link), what is included, how they help a guest choose (quiz, filters, an advisor), and what they do better than us.
3. A table: **for each of our 24 trips, the closest competitor trip and who is better, and why.**

## Agent 5: Local expert, final verdict (Opus)

Output: `research/final-review/report.md` (the one Dulan reads)

Read the 4 reports and check their proof (open the sources; spot-check at least 10 claims). Then:
1. **Verdict:** are our trips and our recommendations the best in Sri Lanka and better than the 10 competitors? Answer per area: trips, things to do, the engine, practical planning, seasons, prices. Pass / Close / Fail, with the main reason.
2. **Top 10 fixes**, ranked by how many guests they help. Each: what, why (proof), which file or trip, how big a job.
3. **Must-have gaps** to add (trips or things to do).
4. **Where the agents disagree**, and your call.
5. **Keep:** what is already the best and must not break.
6. **Questions for Dulan**, one at a time, each with a recommended answer.
7. What a real local guide should still confirm (things an AI cannot check).

Keep it short: the summary must fit on 2 screens. Details stay in the 4 agent files.

---

## Supervisor: order and final check

1. Agents 1 and 4 start at the same time (both research).
2. Agent 2 starts when 1 and 4 are done (it needs the gaps and competitor prices).
3. Agent 3 can start with 1 (it needs Agent 1's sources for the tourist types).
4. Agent 5 runs last.
5. The supervisor checks: every finding has proof, nothing in the repository changed except `research/final-review/`, simple English. Then one commit `docs(research): final strict review of trips and the recommendation engine` and one pull request into `development`. Dulan merges.
