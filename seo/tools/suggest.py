#!/usr/bin/env python3
"""Collect Google search suggestions (what people type) for MadeForSriLanka's markets.

Shows WHAT people search, not HOW MANY. Use Ahrefs for monthly numbers.

Usage:
  python3 seo/tools/suggest.py "sri lanka itinerary" gb en
  python3 seo/tools/suggest.py --all            # the standard seed list, all markets
Output: JSON to stdout. Save it under seo/data/ with the date in the name.
"""
import json, sys, time, urllib.parse, urllib.request

MARKETS = {
    "gb": ("en", ["sri lanka itinerary", "sri lanka tour", "sri lanka holidays", "sri lanka private tour",
                  "sri lanka private driver", "sri lanka with driver", "sri lanka 2 weeks", "sri lanka 10 days",
                  "sri lanka 3 weeks", "sri lanka family holiday", "sri lanka honeymoon", "sri lanka in",
                  "best time to visit sri lanka", "sri lanka safari", "sri lanka ayurveda", "sri lanka train"]),
    "au": ("en", ["sri lanka tour", "sri lanka tours from", "sri lanka itinerary", "sri lanka private tour",
                  "sri lanka driver", "sri lanka family", "sri lanka 2 weeks", "sri lanka in"]),
    "de": ("de", ["sri lanka rundreise", "sri lanka reise", "sri lanka mit fahrer", "sri lanka privat",
                  "sri lanka 2 wochen", "sri lanka 3 wochen", "sri lanka 10 tage", "sri lanka urlaub",
                  "sri lanka ayurveda", "sri lanka beste reisezeit", "sri lanka route", "sri lanka familie"]),
    "ch": ("de", ["sri lanka rundreise", "sri lanka reise", "sri lanka mit fahrer", "sri lanka ayurveda", "sri lanka ferien"]),
    "nl": ("nl", ["sri lanka rondreis", "sri lanka reis", "sri lanka met chauffeur", "sri lanka privé",
                  "sri lanka 2 weken", "sri lanka 3 weken", "sri lanka vakantie", "sri lanka route",
                  "sri lanka beste reistijd", "sri lanka met kinderen"]),
}


def suggest(q, gl, hl):
    u = ("https://suggestqueries.google.com/complete/search?client=firefox&hl=%s&gl=%s&q=%s"
         % (hl, gl, urllib.parse.quote(q)))
    try:
        return json.loads(urllib.request.urlopen(u, timeout=10).read().decode("utf-8", "ignore"))[1]
    except Exception as e:  # network or format change: report, don't invent
        return ["ERROR: " + str(e)]


if __name__ == "__main__":
    out = {}
    if len(sys.argv) > 1 and sys.argv[1] != "--all":
        q, gl, hl = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "gb"), (sys.argv[3] if len(sys.argv) > 3 else "en")
        out[gl + "|" + q] = suggest(q, gl, hl)
    else:
        for gl, (hl, seeds) in MARKETS.items():
            for q in seeds:
                out[gl + "|" + q] = suggest(q, gl, hl)
                time.sleep(0.3)
    print(json.dumps(out, ensure_ascii=False, indent=1))
