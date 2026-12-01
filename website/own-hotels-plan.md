# Plan: "I'll book my own hotels" (2026-12-01)

**Why:** many visitors book their own hotels and hire only a private car and driver-guide. "Private driver" searches appear in all 5 markets (`seo/2026-12-01-search-words.md`).

## Decisions (Dulan, 2026-12-01; rules confirmed by Dulan as owner, 2026-12-01; the sample amounts still need real values)

| # | Question | Answer |
| --- | --- | --- |
| 1 | Offer it? | Yes, as a choice on every trip: **Hotels: We book them / I'll book my own** |
| 2 | Driver-guide's room and meals | We arrange them, for a fixed **driver-guide stay** amount per night, added to the price |
| 3 | A hotel far from the planned stop | We check each hotel. Within about 15 km of the stop: no change. Further: we show the extra drive time and cost before they pay |
| 4 | Tickets | Still included |
| 5 | When they give us their hotels | In "My booking", up to 14 days before arrival. The deposit can be paid first |

## Sample values (the owner sets the real ones)

| Item | Sample |
| --- | --- |
| Driver-guide stay, per night | USD 25 (sample) |
| Distance with no change | about 15 km from the planned stop |
| Extra km rate | USD 0.50 per km (sample) |

## What changes on the site

1. **Trip page, "Where you stay":** a switch at the top:
   - "We book them": as now
   - **"I'll book my own"**: hides the hotel cards and level buttons. It shows a short note: "Book any hotel near these stops: Sigiriya (2 nights), Kandy (1 night)… Pick one with a driver room if you can."
2. **Price lines:**
   - the Hotels line is removed
   - a new line: **"Driver-guide's stay · N nights · USD 25 a night (sample)"**
   - car and tickets stay the same
   - the per-person price and the total update at once
3. **Make it yours panel and bottom bar:** show "Your own hotels" in place of the hotel level.
4. **Trip cards:** a small "or without hotels from USD X" line.
5. **Day stops:** "Night in Sigiriya · your own hotel" in place of the hotel name.
6. **Booking and "Send me this plan":** these say "Hotels: booked by you". The pay sheet says: "Add your hotels in My booking up to 14 days before you arrive."
7. **My booking:** a list of nights, with hotel name + town for each, and a status:
   - "Within 15 km ✓"
   - "Further away: about +40 km, +USD 20 (sample). We'll confirm"
   - The distance is worked out from the town (a sample check). The owner confirms it.
8. **Good to know / FAQ:** "Can I book my own hotels?" Yes, with the rules above.
9. **Search words:** "private driver" pages can lead with this option later. The seo-specialist agent drafts the text.

## Checks

- Prices: car + tickets + driver stay + extras = total, with no rounding gap.
- Switching back to "We book them" brings back the hotel levels and the per-stop changes.
- Test at 320, 390, 768 and 1280 px. The old test sets must pass.
