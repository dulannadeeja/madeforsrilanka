# Website checks

Browser checks for `website/fresh-short.html`. They use Playwright with Chromium.

## Run

```bash
python3 -m http.server 8811
```

Run the server above from the repository root, in its own terminal. Then:

```bash
tests/run-all.sh
```

- To use another address, set `MFSL_URL` to the page, or `MFSL_BASE` to its folder.
- Screenshots and logs go to a temporary folder, never into the repository.

## What each check covers

| File | Checks |
| --- | --- |
| `bugtest.js`, `bugtest2.js` | The main flows, the menu, booking, no sideways scrolling, no page errors |
| `ptest.js` | The price panel and children |
| `hst.js` | Hotel per stop, the price lines add up, "Send me this plan", Flying on |
| `cur.js` | Currencies, the pay sheet, the month fit |
| `tp9.js` | The 9 trip-page parts (gallery, tabs, highlights, PDF…) |
| `place-pages.js` | The 22 place pages, the photo viewer, the details sheet |
| `days-map.js` | Folding days, stops, the full-screen map, the stop sheet, print |
| `own-hotels.js` | "I'll book my own hotels", My booking hotel form |
| `car-hire.js`, `car-hire-warning.js` | Car hire: route, prices, long-day warning, booking; crew page |
| `easy.js` | Easier pages: one button per card, Kotiya box, Talk to us |
| `measure.js` | Page length, text under 14 px, tap targets under 44 px |
| `seo.js` | Titles, descriptions, Maldives removed |

When a page changes on purpose, update the check in the same commit.
