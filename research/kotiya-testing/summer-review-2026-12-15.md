# Expert review of the summer routes, and coverage (2026-12-15)

Advice, not decisions. Asked by Dulan: "Review new packages with experts. Also look other packages and how much we covered."

Three experts (AI agents, each with its own brief) reviewed the 6 May–Sep routes built on 2026-12-15 (commit 84cf9f1). Their full reports are in `summer-review-2026-12-15/`:

- **Ground operator** (`expert-ground.md`): checked seasons, routing and safety, with web sources.
- **UK travel agent** (`expert-agent.md`): compared our trips with 12 private or tailor-made trips from other companies, with links.
- **Guest panel** (`expert-guest.md`): 6 July/August guests.

The supervisor checked their claims against the data. Two claims were wrong:

- "Only 2 of 29 trips show a price": wrong. The input list used an old, mostly empty mockup field; the site prices every trip.
- "Rapids has Arugam Bay 4 nights": the built route has 3. The draft table said 4 by mistake; it is now fixed.

## 1. Verdicts on the 6 summer routes

| Trip | Ground | Travel agent | Guests | Main points |
| --- | --- | --- | --- | --- |
| Two Weeks in Paradise | FIX | GOOD | GOOD | Kandy 1 night is short; Yala in Sep uses the Udawalawe swap (already built) |
| The Long Way Round | GOOD | GOOD | GOOD | The strongest of the six |
| Gentle Island | FIX | FIX | FIX | 7 h drive from Ella on the last day; Dambulla cave temple has steps ("no climbs") |
| Temples, Tea & Calm | FIX | FIX | FIX | 7 h last day spoils the calm; the Trincomalee Ayurveda stay is still a sample |
| Little Explorers | FIX | FIX | FIX | Plain line still says "Dec–Apr"; many hotel changes for small children |
| Rapids, Peaks & Mist | FIX | FIX | FIX | 7h50 last day from Arugam Bay; plain line still says "the south coast"; Kitulgala river high in May–Aug (ask the operator) |

## 2. What all three agree on

| # | Finding | Proposed fix |
| --- | --- | --- |
| 1 | Long last days: Ella to the airport 7 h (Gentle Island, Temples, Tea & Calm), Arugam Bay to the airport 7h50 (Rapids) | End in Nuwara Eliya or Kandy instead (about 5h30 or 3h30 to the airport) |
| 2 | Two plain lines are wrong in summer | Little Explorers: "Dec–Apr · families, easy days" → "families, easy days". Rapids: "…Ella hikes and the south coast" → "…Ella hikes and a beach" |
| 3 | Little Explorers moves hotel too often for small children | Fewer stops (e.g. drop the Nuwara Eliya night, Kandy 2) |

## 3. Our trips compared with other companies (travel agent, 12 trips)

| Gap | Other companies | Us |
| --- | --- | --- |
| A first night near the airport after a long flight | 9 of 12 | None |
| A summer safari trip (Minneriya, Kaudulla, Wilpattu) | Several | Our wildlife trips are closed May–Sep |
| Passikudah beach | 4 of 12 | All summer routes use Trincomalee |
| The north (Jaffna) | 4 of 12 | None |

## 4. How many guests we cover now (script, 6 groups × 7 first tiles × 7, 10, 14 nights)

Share of answers where Kotiya's trip is great in that month, and no rough-sea or October rule lowers it:

| First tile | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Beaches | 100% | 100% | 100% | 39% | 0% | 94% | 94% | 94% | 94% | 0% | 61% | 100% |
| History | 100% | 100% | 100% | 100% | 0% | 39% | 72% | 72% | 72% | 0% | 0% | 100% |
| Tea hills | 100% | 100% | 100% | 100% | 0% | 67% | 100% | 100% | 100% | 11% | 11% | 100% |
| Wildlife | 94% | 100% | 100% | 100% | 0% | 89% | 100% | 100% | 83% | 6% | 50% | 100% |
| Adventure | 100% | 100% | 100% | 94% | 0% | 100% | 100% | 100% | 100% | 11% | 39% | 100% |
| Local life | 100% | 100% | 100% | 94% | 22% | 89% | 100% | 100% | 100% | 33% | 44% | 100% |
| Ayurveda | 100% | 100% | 100% | 83% | 0% | 72% | 72% | 72% | 72% | 11% | 11% | 100% |

Same answers, and the trip's main feeling is also the guest's first tile (compare with `seasons-2026-12-15.md`, before the summer routes):

| First tile | Jun before → now | Jul before → now | Aug before → now | Sep before → now |
| --- | --- | --- | --- | --- |
| Tea hills | 0% → 56% | 28% → 83% | 28% → 83% | 28% → 83% |
| Adventure | 0% → 44% | 0% → 44% | 0% → 44% | 0% → 44% |
| Ayurveda | 0% → 50% | 0% → 50% | 0% → 50% | 0% → 50% |
| History | 0% → 22% | 83% → 56% | 83% → 56% | 78% → 56% |
| Beaches | 78% → 78% | 78% → 78% | 78% → 78% | 78% → 78% |

**History went down in Jul–Sep.** Heart of the Island, First Love and Kings, Temples & Tea are now open as "OK" months. As history trips, they win the first-tile pick over trips that are great then (Kandy Perahera, In the Footsteps of Sita). Proposed rule (to ask Dulan): the first-tile pick prefers a trip that is great in the guest's month; an "OK" one wins only when no great one fits.

**Still weak:** May and October (almost no great trip for any tile).

## 5. After "Address all" (Dulan, 2026-12-15)

Built: the 5 route fixes, the 2 short lines, Rapids great only Jul–Aug, and the rule "a great-month trip for the guest's group goes before an OK one". New trips: drafts only (`new-trips-draft-2026-12-15.md`).

Sample compare: 319 of 31,416 answers change trip (plus 712 that keep the trip with other nights, from the new routes).

Coverage, same script (main feeling = first tile, great month), Jun / Jul / Aug / Sep:

| First tile | Before the fixes | After |
| --- | --- | --- |
| History | 22 / 56 / 56 / 56% | 28 / 56 / 56 / 56% |
| Adventure | 44 / 44 / 44 / 44% | 0 / 44 / 44 / 0% (Rapids is only OK in Jun and Sep now) |
| Wildlife | 50 / 50 / 50 / 33% | 50 / 50 / 50 / 39% |
| Others | unchanged | unchanged |

History in Jul–Aug stays at 56%: for 10 nights no great history trip is close to the nights, so Heart of the Island (OK) still wins under the nights rule.
