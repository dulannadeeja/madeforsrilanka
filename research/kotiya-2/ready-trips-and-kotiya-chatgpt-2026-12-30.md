# Ready trips and Kotiya 2.0: Dulan's ChatGPT review (read 2026-12-30)

Source: a ChatGPT chat Dulan shared on 2026-12-30 ("Website UI UX Review"). This file is **advice, not decisions** (AGENTS.md: research is advice). Decisions are in `decisions.md`; the plan is `wp0/13-switchover-plan.md` §5.

## Dulan's own words in the chat

> Since kotiya 2.0 will giving fully customized tours rather than re arranging pre defined set of packages to match needs I think we don’t need to give ready made trip night cut out completely but we can give extension

## ChatGPT's short summary (copied as given)

Revised Holiday Product Architecture — Made for Sri Lanka

Since Kotiya 2.0 will independently construct fully personalised holidays rather than rearranging predefined packages, we should simplify ready-made holiday customisation and clearly differentiate the two products.

1. Ready-Made Holidays — Curated, Not Reconstructed

Preserve the original core itinerary, destinations, sequence and minimum duration.

Allow customers to:

Extend existing destination stays.
Add compatible holiday extensions.
Upgrade or change accommodation.
Add or remove optional experiences.
Change travel dates and traveller count.

Do not allow:

Reduction of core nights.
Removal of core destinations or essential experiences.
Major route restructuring or itinerary compression.
2. Holiday Extensions — Enhance, Not Replace

Introduce modular extensions such as beach stays, wildlife, hill country, Coastal Living and specialist experiences.

Extensions can be added before, during or after the core itinerary, subject to geographical feasibility, seasonality, availability, travel time, operational constraints and commercial viability.

Support multiple compatible extensions while preserving the original holiday identity. Dynamically recalculate duration, itinerary and pricing.

3. Kotiya 2.0 — Construct, Not Rearrange

Customers requiring shorter holidays, different destinations or significant itinerary changes should be directed to Kotiya 2.0.

Transfer relevant traveller preferences and existing selections to Kotiya without forcing the original package route.

Kotiya must independently construct the most suitable holiday using the approved modular travel intelligence architecture.

4. Shared Architecture

Both products should use the same destination, experience, accommodation, seasonal, routing, commercial and validation intelligence.

Avoid duplicated data, pricing logic and optimisation engines. The fundamental difference should be protected itinerary constraints versus independent itinerary construction.

5. UI/UX Changes

Replace the generic “Customise this trip” action with clearer options:

Book this holiday.
Extend your holiday.
Build your own trip with Kotiya.

Clearly display core nights, additional nights, total duration, updated itinerary and pricing.

6. Coastal Living

Maintain Coastal Living as an independent holiday product while supporting its integration as a compatible extension or component of Kotiya-generated holidays.

7. Implementation Requirements

Audit the existing codebase and approved architectural decisions. Identify functionality to retain, reuse, refactor, deprecate or remove, particularly legacy night-removal and package-reconstruction logic.

Preserve existing customer data and bookings. Establish independent acceptance tests for extension compatibility, protected core itineraries, pricing, commercial constraints and Kotiya transitions.

Evaluate architectural conflicts, dependencies, edge cases and implementation requirements before making changes. Avoid unnecessary redevelopment or duplication of existing capabilities.

The objective is to simplify ready-made holidays, protect itinerary quality, improve upselling opportunities and strengthen Kotiya 2.0 as our genuinely personalised travel planning platform.

## Compared with the site today (2026-12-30, after switchover S7b) [V]

| Idea in the chat | On the site today | Plan |
| --- | --- | --- |
| No fewer nights on a ready trip | Built (S7b): the nights − stops at the trip's own nights | Done |
| Extend a stop the trip already has | Built: "Add a night here", up to 3 a stop | Keep |
| Beach nights after the trip | Built: 2, 4 or 7 beach nights at the end | Keep |
| Add or remove optional things | Built: extras can be added; only things with a ticket can be removed, fixed ones cannot | Keep |
| Hotel level, dates, travellers, rooms | Built (Simple, Boutique, Luxury; dates; adults, children, rooms) | Keep |
| Fixed route and stops | Built: a ready trip's stops and order never change on its page | Keep |
| "Short on time? Kotiya builds your own trip, inspired by this one" | The Kotiya box on a trip page sends `/plan?trip=<slug>`, which fills in **the trip's own nights** and nothing else | New step S7c (question RQ1) |
| Buttons "Book this holiday / Extend your holiday / Build your own trip with Kotiya" | "Make it yours" panel and a "Plan with Kotiya" box | Question RQ2 |
| Extensions as modules: wildlife (2–4 nights), hill country (2–5), wellness and other special ones, Coastal Living (up to 14) | Only beach nights at the end | New work after S8 (RQ3, RQ4) |
| Extensions placed before, inside or after the trip, each checked for roads, season, pace | Beach nights only after the trip | RQ4 |
| One shared knowledge and checker, no second engine | Kotiya 2.0 has the published knowledge and its own checker (`lib/kotiya/validate`) | Rule for the extension work: use them |
| Coastal Living as its own product, also as an extension | Decided 2026-12-18: a standalone page first, then the Kotiya tile | RQ5 |
| Margins, contingency, deposit rules, availability checks | Not in the chat's scope for now: prices use the ready trip rates (SQ2) | No change |
