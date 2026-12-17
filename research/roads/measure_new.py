"""Phase 2 Task 5 (decisions.md 2026-12-17 point 2): measure roads for the 7 new stops with OSRM, then apply the road time rule.
Polite: OSRM table service, few requests, 1.2 s apart. Writes research/roads/measured-<today>.json (raw OSRM output) and, in
app/src/db/seed/kotiya2/: roads-new.json, thing-drives-new.json, hotels-new.json. Kotiya 1 files are not touched.
Rule is the same as apply.py: OSRM minutes x hill factor x 1.15, rounded up to 10 min, never below the researched time.
Run from the repository root: python3 research/roads/measure_new.py"""
import json, math, re, sys, time, urllib.parse, urllib.request

APP = "app/src/db/seed/"
OUTDIR = APP + "kotiya2/"
TODAY = time.strftime("%Y-%m-%d")
UA = {"User-Agent": "trip-planning-script/1.0"}
NEW = ["ahangama", "hiriketiya", "pasikudah", "kalpitiya", "haputale", "kitulgala", "wilpattu"]
D = json.load(open(APP + "mockup-data.json"))
P2 = json.load(open("research/kotiya-2/phase2/stops.json"))
N = json.load(open(APP + "things-new.json"))
ADDED = json.load(open(APP + "things-added.json"))
XLL = json.load(open(APP + "xll.json"))

# Researched time, low end of the range, minutes (research/kotiya-2/stops-research-2026-12-16.md; estimates)
FLOOR = {"ahangama|galle": 25, "ahangama|mirissa": 30, "hiriketiya|tangalle": 30, "hiriketiya|mirissa": 50,
         "ella|haputale": 60, "haputale|nuwara": 150, "pasikudah|trinco": 210, "pasikudah|polonnaruwa": 150,
         "airport|kalpitiya": 180, "anuradhapura|kalpitiya": 180, "airport|kitulgala": 150, "kandy|kitulgala": 180,
         "kitulgala|nuwara": 180, "anuradhapura|wilpattu": 60, "airport|wilpattu": 180}

# Hill factor: same rule as apply.py. Haputale is a hill stop like Ella. Kitulgala is on the edge of the hills:
# a leg between it and a hill stop uses the lowland-to-hills value apply.py gives airport-ella (1.45).
HILL = {"kandy", "nuwara", "ella", "haputale"}
def factor(a, b):
    if a in HILL and b in HILL: return 1.7
    if "nuwara" in (a, b) or ("airport" in (a, b) and "ella" in (a, b)): return 1.45
    if "haputale" in (a, b) and "airport" in (a, b): return 1.45
    if "kitulgala" in (a, b) and (a in HILL or b in HILL): return 1.45
    return 1.1
def up10(x): return math.ceil(round(x, 6) / 10) * 10

def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return json.loads(r.read())
        except Exception as e:
            print("retry", i, e, file=sys.stderr); time.sleep(3 + 3 * i)
    raise SystemExit("failed " + url[:120])
def table(src, dst):
    pts = src + dst
    coords = ";".join(f"{p[1]},{p[0]}" for p in pts)
    q = f"sources={';'.join(map(str, range(len(src))))}&destinations={';'.join(map(str, range(len(src), len(pts))))}&annotations=duration,distance"
    j = get(f"https://router.project-osrm.org/table/v1/driving/{coords}?{q}"); time.sleep(1.2)
    return j["distances"], j["durations"]
def dist(a, b):
    r = math.pi / 180
    return 2 * 6371 * math.asin(math.sqrt(math.sin((b[0] - a[0]) * r / 2) ** 2 + math.cos(a[0] * r) * math.cos(b[0] * r) * math.sin((b[1] - a[1]) * r / 2) ** 2))

pts = {**D["PLL"], **D["PLLX"]}
pts = {k: tuple(v) for k, v in pts.items()}
for s in NEW: pts[s] = (P2[s]["lat"], P2[s]["lng"])
# Wilpattu: the stop point is the park centre; route from the main entrance instead (Nominatim, hotels asked 1 s apart)
r = get("https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode({"q": "Wilpattu National Park Main Entrance", "format": "json", "limit": 1, "countrycodes": "lk"})); time.sleep(1.2)
entrance = (round(float(r[0]["lat"]), 4), round(float(r[0]["lon"]), 4)); entrance_label = r[0]["display_name"][:110]
route_pt = dict(pts); route_pt["wilpattu"] = entrance
ALL = sorted(pts)

out = {"source": "OpenStreetMap data via the OSRM public router (router.project-osrm.org)", "measured": TODAY,
       "wilpattu_entrance": {"lat": entrance[0], "lng": entrance[1], "label": entrance_label, "note": "routed from the park's main entrance (Hunuwilagama side), not the park centre in stops.json"},
       "stops": {}, "things": {}}
# 1) new stop -> every stop (km, OSRM min), keep OSRM <= 360 min
dm, tm = table([route_pt[s] for s in NEW], [route_pt[s] for s in ALL])
for i, a in enumerate(NEW):
    for j, b in enumerate(ALL):
        if a == b or dm[i][j] is None: continue
        k = "|".join(sorted([a, b]))
        if k in out["stops"]: continue
        out["stops"][k] = [round(dm[i][j] / 1000), round(tm[i][j] / 60)]
# 2) things: live things with coordinates (as measure.py + things-added; hidden ones left out)
hidden = set(ADDED["hidden"]); things = {}
for x in N["experiences"] + ADDED["experiences"]:
    if x.get("lat") and x["id"] not in hidden: things[x["id"]] = (x["lat"], x["lng"])
for k, v in XLL.items():
    if isinstance(v, list) and len(v) == 2 and k not in hidden: things.setdefault(k, tuple(v))
# A safari thing whose point is inside its park starts at the park gate (controller ruling, Task 5 check): use the entrance point.
# The seed coordinates are not changed.
AT_GATE = ["wilpattu-leopard-safari"]
for t in AT_GATE: things[t] = entrance
out["things_at_gate"] = {"ids": AT_GATE, "note": "location replaced by the Wilpattu main entrance for thing drives only; seed coordinates unchanged"}
ids = sorted(things)
for k in range(0, len(ids), 80):
    chunk = ids[k:k + 80]
    dm2, tm2 = table([route_pt[s] for s in NEW], [things[t] for t in chunk])
    for i, s in enumerate(NEW):
        for n, t in enumerate(chunk):
            if dm2[i][n] is not None: out["things"].setdefault(s, {})[t] = [round(dm2[i][n] / 1000, 1), round(tm2[i][n] / 60)]
json.dump(out, open(f"research/roads/measured-{TODAY}.json", "w"), indent=1, ensure_ascii=False)

# 3) apply the rule
legs, floors = {}, []
for k, (km, mn) in sorted(out["stops"].items()):
    if mn > 360: continue
    a, b = k.split("|"); f = factor(a, b); new = up10(mn * f * 1.15); fl = FLOOR.get(k)
    final = max(new, fl) if fl else new
    if fl: floors.append(k)
    legs[k] = {"km": km, "minutes": final, "source": "research" if fl and fl > new else "map", "measured": TODAY, "osrm": mn, "factor": f, "floor": fl}
drives = {}
for s, m in out["things"].items():
    f = 1.7 if s in HILL else 1.1
    for t, (km, mn) in sorted(m.items()):
        v = up10(mn * f * 1.15)
        if v <= 90: drives.setdefault(s, {})[t] = v
json.dump({"_": "Roads from the 7 new stops (decisions.md 2026-12-17 point 2): OSRM time x hill factor + 15 percent, rounded up to 10 min, never below the researched time. Samples until Task 6 loads them. Wilpattu is routed from the park's main entrance (%.4f, %.4f), not the park centre. osrm/factor/floor are kept so the numbers can be checked." % entrance,
           "measured": TODAY, "legs": legs}, open(OUTDIR + "roads-new.json", "w"), indent=1)
json.dump({s: drives.get(s, {}) for s in NEW}, open(OUTDIR + "thing-drives-new.json", "w"), indent=1)
hot = {}
for s in NEW:
    nm = P2[s]["name"]
    hot[s] = [{"level": lv, "name": f"Sample {lv} stay, {nm}", "isSample": True} for lv in ("Simple", "Boutique", "Luxury")]
json.dump(hot, open(OUTDIR + "hotels-new.json", "w"), indent=1)
print("legs", len(legs), {s: sum(s in k.split("|") for k in legs) for s in NEW}, "floors", len(floors), "drives", {s: len(v) for s, v in drives.items()})
