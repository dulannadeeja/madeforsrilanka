"""Step 1: write measured roads (decisions.md 2026-12-06) into the mockup, the seed data, a seed source file and migration 0029."""
import json, math, re

ROOT = "/home/user/madeforsrilanka/"
APP = ROOT + "app/src/db/"
M = json.load(open(ROOT + "research/roads/measured.json"))
DATE = M["measured"]
HILL = {"kandy", "nuwara", "ella"}

def factor(a, b):
    if a in HILL and b in HILL: return 1.7
    if "nuwara" in (a, b) or ("airport" in (a, b) and "ella" in (a, b)): return 1.45
    return 1.1

def up10(x): return math.ceil(x / 10) * 10

D = json.load(open(APP + "seed/mockup-data.json"))
old = {}
for k, v in D["LEGS"].items():
    old.setdefault("|".join(sorted(k.split("|"))), v)

final = {}
for k, (km, mn) in sorted(M["stops"].items()):
    a, b = k.split("|"); new = up10(mn * factor(a, b) * 1.15); o = old.get(k)
    final[k] = {"km": km, "min": max(new, o[1]) if o else new, "from": "research" if o and o[1] > new else "map"}
missing = [k for k in old if k not in final]
assert not missing, missing

things = {}
for t, v in sorted(M["things"].items()):
    f = 1.7 if v["stop"] in HILL else 1.1
    things[t] = [v["stop"], round(2 * v["km"]), up10(v["min"] * f * 1.15) if v["min"] else 0]

def new_legs(L):
    out = {}
    for k in L:
        s = "|".join(sorted(k.split("|"))); out[k] = [final[s]["km"], final[s]["min"]]
    have = {"|".join(sorted(k.split("|"))) for k in L}
    for s in final:
        if s not in have: out[s] = [final[s]["km"], final[s]["min"]]
    return out

# 1) mockup html
p = ROOT + "website/fresh-short.html"; h = open(p).read()
i = h.index("const LEGS=") + len("const LEGS=")
L, end = json.JSONDecoder().raw_decode(h, i)
h = h[:i] + json.dumps(new_legs(L), separators=(",", ":")) + h[end:]
open(p, "w").write(h)

# 2) seed data
D["LEGS"] = new_legs(D["LEGS"])
open(APP + "seed/mockup-data.json", "w").write(json.dumps(D, separators=(",", ":"), ensure_ascii=False))

# 3) sources for the seed
src = {"_": "OpenStreetMap data (ODbL) via the OSRM public router, measured once on the date below; time = map x factor + 15%, rounded up to 10 min, or the researched time when longer (decisions.md 2026-12-06)",
       "measured": DATE, "legs": {k: v["from"] for k, v in final.items()},
       "things": {"_": "id: [nearest stop, km there and back, one-way minutes]", **things}}
open(APP + "seed/roads.json", "w").write(json.dumps(src, indent=1) + "\n")

# 4) migration: fill existing rows
sql = []
for k, v in final.items():
    a, b = k.split("|")
    sql.append(f"""INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('{a}','{b}',{v['km']},{v['min']},'{v['from']}','{DATE}') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";""")
for t, (stop, km, mn) in things.items():
    sql.append(f"""UPDATE "experiences" SET "km_from_stay" = {km}, "km_checked_at" = '{DATE}', "drive_stop" = '{stop}', "drive_minutes" = {mn} WHERE "id" = '{t}';""")
p = APP + "migrations/0029_road_sources.sql"; s = open(p).read().rstrip()
assert "INSERT" not in s
s += "--> statement-breakpoint\n-- Measured roads and side trips (OpenStreetMap, decisions.md 2026-12-06).\n" + "\n--> statement-breakpoint\n".join(sql) + "\n"
open(p, "w").write(s)
print("legs", len(final), "map", sum(v["from"] == "map" for v in final.values()), "things", len(things))
