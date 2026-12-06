"""Turns the research (things-to-do.json) into website rows (Dulan, 2026-12-05: all 84 new things go on the site).

Inputs: things-to-do.json, geo.json (map points, base town) and credits.json (Commons photos), paths as arguments.
Outputs: app/src/db/seed/things-new.json (read by the seed) and the migration that adds them to the live database.
Run: python3 -I to-site.py <geo.json> <credits.json> <migration.sql>
Rules (decisions.md 2026-12-05): prices are samples; price for 2 = typical per-person tour price x 2, extra person = that
price, rounded up to USD 5; no tour price -> middle typical price of the same tile + the entry ticket ("estimated").
"""
import json, math, re, statistics, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent / "app"
geo = json.load(open(sys.argv[1]))
credits = json.load(open(sys.argv[2]))
mig = Path(sys.argv[3])
items = json.load(open(HERE / "things-to-do.json"))["items"]

TILE_TAG = {"wild": "wild", "beach": "beach", "hist": "hist", "tea": "calm", "adv": "adv", "loc": "loc"}
SITE_TAGS = {"wild", "beach", "hist", "calm", "adv", "loc", "rom"}
REGION = {"sigiriya": "cultural", "polonnaruwa": "cultural", "anuradhapura": "cultural", "kandy": "kandy", "nuwara": "hills",
          "ella": "hills", "kitulgala": "west", "yala": "yala", "udawalawe": "yala", "arugam": "east", "trinco": "east",
          "mirissa": "south", "galle": "south", "hikkaduwa": "south", "elpitiya": "south", "bentota": "south",
          "colombo": "west", "negombo": "west", "kalpitiya": "west", "airport": "west", "jaffna": "north"}
TOWN = {"sigiriya": "Sigiriya", "polonnaruwa": "Polonnaruwa", "anuradhapura": "Anuradhapura", "kandy": "Kandy", "nuwara": "Nuwara Eliya",
        "ella": "Ella", "kitulgala": "Kitulgala", "yala": "Yala", "udawalawe": "Udawalawe", "arugam": "Arugam Bay", "trinco": "Trincomalee",
        "mirissa": "Mirissa", "galle": "Galle", "hikkaduwa": "Hikkaduwa", "elpitiya": "Elpitiya", "bentota": "Bentota", "colombo": "Colombo",
        "negombo": "Negombo", "kalpitiya": "Kalpitiya", "airport": "Negombo", "jaffna": "Jaffna"}
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
up5 = lambda usd: int(math.ceil(usd / 5.0) * 5)
# Left out of other months only when it really can't run then (Dulan, 2026-12-05); the rest run all year and their best months only move them up.
CLOSED = {"balloon", "esala-perahera", "adams-peak", "pigeon-island-snorkel", "delft-nainativu-islands", "kalpitiya-dolphins", "vesak-lantern-festival",
          "arugam-bay-surf", "weligama-surf", "nilaveli-marble-beach", "vankalai-flamingos"}
RUNS = {"esala-perahera": [6, 7]}  # the research best month is August; the festival runs July-August


def months_text(m):
    if not m:
        return "All year"
    s = set(m)
    start = next((x for x in m if (x - 1) % 12 not in s), m[0])  # a run that wraps past December starts after a gap
    run, x = [start], start
    while (x + 1) % 12 in s and len(run) < len(s):
        x = (x + 1) % 12
        run.append(x)
    return f"{MON[run[0]]}–{MON[run[-1]]}" if len(run) == len(s) and len(s) > 1 else ", ".join(MON[x] for x in sorted(s)) if len(s) > 1 else MON[m[0]]


def hours_text(h):
    if h is None:
        return None
    if h >= 20:
        return "1 night"
    if h < 1:
        return f"{round(h * 60)} min"
    h = round(h * 2) / 2
    return f"{int(h)}½ h" if h % 1 else f"{int(h)} h"


def sentences(text, n):
    parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text or "") if p.strip()]
    return [p.rstrip(".") for p in parts[:n]]


BY_RESEARCH = {"cultural-triangle": "cultural", "south-coast": "south", "south-east": "yala", "east-coast": "east",
               "west-colombo": "west", "north-west": "west", "north": "north"}


def region_of(i, base):
    """The research region decides the area (Dulan chose the east coast, Colombo/west and Jaffna/north areas); the hills split by base town."""
    if i["region"] == "kandy-hills":
        return "kandy" if base == "kandy" else "hills"
    return BY_RESEARCH.get(i["region"]) or REGION.get(base)


def child_usd(t):
    """The research child price is in the ticket's own currency (t.amount); turn it into USD like the adult price."""
    c = t.get("child")
    if c is None or not t.get("amount"):
        return None
    return math.ceil(c * t["usd"] / t["amount"] if t.get("currency") != "USD" else c)  # whole USD


# Middle typical tour price per tile, from every researched tour price (all 102)
by_tile = {}
for i in items:
    if i.get("tour") and i["tour"].get("typical_usd"):
        by_tile.setdefault(i["tile"], []).append(i["tour"]["typical_usd"])
tile_mid = {k: statistics.median(v) for k, v in by_tile.items()}

rows, opts = [], []
new = [i for i in items if not i.get("existing_id")]
for pos, i in enumerate(new):
    g = geo.get(i["id"]) or {}
    base = g.get("base") or i.get("nearest_stop")
    town = TOWN.get(base)
    t = i.get("ticket") or {}
    ticket = math.ceil(t["usd"]) if isinstance(t.get("usd"), (int, float)) and t.get("status") not in ("none", "free") else None
    tour = i.get("tour") or {}
    if tour.get("typical_usd"):
        per, estimated = tour["typical_usd"], False
    else:
        per, estimated = tile_mid[i["tile"]] + (ticket or 0), True
    for2, extra = up5(per * 2), up5(per)
    hours = hours_text(i.get("duration_hours"))
    photos = credits.get(i["id"], [])
    feel = [TILE_TAG[i["tile"]]] + [x for x in i.get("tags", []) if x in SITE_TAGS]
    inc = ["Your private driver-guide", f"Hotel pickup and drop-off{f' in {town}' if town else ''}"]
    if ticket:
        inc.append("Entry ticket")
    tip = None
    if i.get("best_time_of_day"):
        b = i["best_time_of_day"]
        tip = f"Best time: {b}."
    details = {
        "hl": sentences(i.get("what"), 3),
        "inc": inc,
        "exc": ["Tips"],
        "age": f"From {i['min_age']}" if i.get("min_age") else (None if i.get("kids_ok") is not False else "Adults"),
        "tip": tip,
        "pk": f"Hotel pickup, {town}" if town else None,
        "ph": [{"src": f"things/{p['file'][:-4]}", "cap": p["caption"], "by": p["author"], "lic": p["licence"], "url": p["page"],
                **({"lu": p["licence_url"]} if p.get("licence_url") else {})} for p in sorted(photos, key=lambda p: p["n"])],
        "sample": True,
        **({"estimated": True} if estimated else {}),
    }
    details = {k: v for k, v in details.items() if v not in (None, [])}
    rows.append({
        "id": i["id"], "name": i["name_feel"], "placeLabel": i["place"], "region": region_of(i, base), "timeText": hours,
        "fromPriceUsd": for2, "bestMonths": months_text(i.get("best_months")), "effort": i.get("effort"),
        "goodWithKids": bool(i.get("kids_ok")),
        "months": RUNS.get(i["id"], i.get("best_months")) if i["id"] in CLOSED else None, "peakMonths": i.get("best_months"), "offNote": i.get("closed_or_off"),
        "lat": g.get("lat"), "lng": g.get("lng"), "feelings": list(dict.fromkeys(feel)),
        "image": details["ph"][0]["src"] if details.get("ph") else None, "isDayTrip": True, "details": details,
        "ticketAdultUsd": ticket, "ticketChildUsd": child_usd(t) if ticket else None, "ticketIsSample": True,
        "kmFromStay": round(g["km_from_base"]) if g.get("km_from_base") is not None else None, "isSample": True,
        "position": 18 + pos,
    })
    opts.append({"experienceId": i["id"], "position": 0, "name": "Private day trip", "detail": hours or "Ask us",
                 "priceFor2Usd": for2, "extraPersonUsd": extra, "isSample": True})

AREAS = [
    {"slug": "east-coast", "name": "The east coast", "regions": ["east"], "line": "Trincomalee to Arugam Bay: calm bays, whales, surf.", "first": "trinco-whales"},
    {"slug": "colombo-west", "name": "Colombo and the west coast", "regions": ["west"], "line": "City food, temples, lagoons and the dolphin coast.", "first": "gangaramaya-temple"},
    {"slug": "jaffna-north", "name": "Jaffna and the north", "regions": ["north"], "line": "Tamil temples, islands and food far from the crowds.", "first": "jaffna-city-temples"},
]
img = {r["id"]: r["image"] for r in rows}
areas = [{"slug": a["slug"], "name": a["name"], "position": 4 + k, "regions": a["regions"], "image": img.get(a["first"]), "line": a["line"]}
         for k, a in enumerate(AREAS)]

out = {"_about": "84 things to do from research/things-to-do (Dulan, 2026-12-05). Prices, tickets and texts are samples. Photos: Wikimedia Commons, credits in details.ph. Made by research/things-to-do/to-site.py.",
       "experiences": rows, "options": opts, "areas": areas}
(APP / "src/db/seed/things-new.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")

# Migration: adds the rows to a database that already has content (a new database gets them from the seed). Safe to run twice.
q = lambda v: "NULL" if v is None else ("true" if v is True else "false" if v is False else str(v) if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'")
arr = lambda l, typ: "NULL" if l is None else f"ARRAY[{','.join(q(x) for x in l)}]::{typ}[]"
COLS = [("id", "id"), ("name", "name"), ("place_label", "placeLabel"), ("region", "region"), ("time_text", "timeText"), ("from_price_usd", "fromPriceUsd"),
        ("best_months", "bestMonths"), ("effort", "effort"), ("good_with_kids", "goodWithKids"), ("off_note", "offNote"), ("lat", "lat"), ("lng", "lng"),
        ("image", "image"), ("is_day_trip", "isDayTrip"), ("ticket_adult_usd", "ticketAdultUsd"), ("ticket_child_usd", "ticketChildUsd"),
        ("ticket_is_sample", "ticketIsSample"), ("km_from_stay", "kmFromStay"), ("is_sample", "isSample"), ("position", "position")]
sql = ["-- 84 new things to do from the research (decisions.md 2026-12-05). Samples. A new database gets them from the seed (seed/things-new.json)."]
for r in rows:
    cols = [c for c, _ in COLS] + ["months", "feelings", "details"]
    vals = [q(r[k]) for _, k in COLS] + [arr(r["months"], "smallint"), arr(r["feelings"], "text"), q(json.dumps(r["details"], ensure_ascii=False)) + "::jsonb"]
    sql.append(f'INSERT INTO "experiences" ({", ".join(chr(34) + c + chr(34) for c in cols)}) VALUES ({", ".join(vals)}) ON CONFLICT ("id") DO NOTHING;')
for o in opts:
    sql.append(f'INSERT INTO "experience_options" ("experience_id", "position", "name", "detail", "price_for_2_usd", "extra_person_usd", "is_sample") '
               f'SELECT {q(o["experienceId"])}, 0, {q(o["name"])}, {q(o["detail"])}, {o["priceFor2Usd"]}, {o["extraPersonUsd"]}, true '
               f'WHERE NOT EXISTS (SELECT 1 FROM "experience_options" WHERE "experience_id" = {q(o["experienceId"])});')
for a in areas:
    sql.append(f'INSERT INTO "areas" ("slug", "name", "position", "regions", "image", "line") VALUES ({q(a["slug"])}, {q(a["name"])}, {a["position"]}, '
               f'{arr(a["regions"], "text")}, {q(a["image"])}, {q(a["line"])}) ON CONFLICT ("slug") DO NOTHING;')
mig.write_text("\n--> statement-breakpoint\n".join(sql) + "\n")
print(len(rows), "things,", sum(1 for r in rows if r["details"].get("estimated")), "estimated prices,", len(areas), "areas")
