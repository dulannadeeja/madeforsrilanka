"""Step 1 (decisions.md 2026-12-06): measure roads with OpenStreetMap routing (OSRM public server), once.
Writes measured.json: stop pairs, thing side trips, hotel locations + side trips. Polite: few requests, 1 s apart.
Run from the repository root: python3 research/roads/measure.py research/roads/measured.json"""
import json, math, sys, time, urllib.parse, urllib.request

APP = "app/src/db/seed/"
OUT = sys.argv[1]
UA = {"User-Agent": "trip-planning-script/1.0"}
D = json.load(open(APP + "mockup-data.json"))
N = json.load(open(APP + "things-new.json"))
XLL = json.load(open(APP + "xll.json"))

def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return json.loads(r.read())
        except Exception as e:
            print("retry", i, e, file=sys.stderr); time.sleep(3 + 3 * i)
    raise SystemExit("failed " + url[:120])

stops = {**D["PLL"], **D["PLLX"]}
S = sorted(stops)
def dist(a, b):
    r = math.pi / 180
    return 2 * 6371 * math.asin(math.sqrt(math.sin((b[0] - a[0]) * r / 2) ** 2 + math.cos(a[0] * r) * math.cos(b[0] * r) * math.sin((b[1] - a[1]) * r / 2) ** 2))
def nearest(p): return min(S, key=lambda s: dist(stops[s], p))

def table(src, dst):
    """OSRM table: src/dst are lists of (lat,lng). Returns (km, min) matrices."""
    pts = src + dst
    coords = ";".join(f"{p[1]},{p[0]}" for p in pts)
    q = f"sources={';'.join(map(str, range(len(src))))}&destinations={';'.join(map(str, range(len(src), len(pts))))}&annotations=duration,distance"
    j = get(f"https://router.project-osrm.org/table/v1/driving/{coords}?{q}"); time.sleep(1.2)
    return j["distances"], j["durations"]

out = {"source": "OpenStreetMap data via the OSRM public router (router.project-osrm.org)", "measured": time.strftime("%Y-%m-%d"), "stops": {}, "things": {}, "hotels": {}}
# 1) every pair of stops
dm, tm = table([stops[s] for s in S], [stops[s] for s in S])
for i, a in enumerate(S):
    for j, b in enumerate(S):
        if a < b and dm[i][j] is not None:
            out["stops"][a + "|" + b] = [round(dm[i][j] / 1000), round(tm[i][j] / 60)]
# 2) things: side trip from the nearest stop
things = {}
for x in N["experiences"]:
    if x.get("lat"): things[x["id"]] = (x["lat"], x["lng"])
for k, v in XLL.items():
    if isinstance(v, list) and len(v) == 2: things.setdefault(k, tuple(v))
ids = sorted(things)
for k in range(0, len(ids), 60):
    chunk = ids[k:k + 60]
    by = {}
    for t in chunk: by.setdefault(nearest(things[t]), []).append(t)
    for s, ts in by.items():
        dm2, tm2 = table([stops[s]], [things[t] for t in ts])
        for n, t in enumerate(ts):
            if dm2[0][n] is not None:
                out["things"][t] = {"stop": s, "km": round(dm2[0][n] / 1000, 1), "min": round(tm2[0][n] / 60), "straight_km": round(dist(stops[s], things[t]), 1)}
# 3) example hotels: find them on the map (Nominatim), then the road from their stop
for stop, names in D["HOT"].items():
    for name in names:
        q = urllib.parse.urlencode({"q": f"{name}, Sri Lanka", "format": "json", "limit": 1, "countrycodes": "lk"})
        r = get("https://nominatim.openstreetmap.org/search?" + q); time.sleep(1.2)
        h = {"stop": stop, "found": bool(r)}
        if r:
            p = (float(r[0]["lat"]), float(r[0]["lon"])); h.update(lat=p[0], lng=p[1], label=r[0].get("display_name", "")[:90])
            if stop in stops:
                dm3, tm3 = table([stops[stop]], [p]); h.update(km=round(dm3[0][0] / 1000, 1) if dm3[0][0] is not None else None, min=round(tm3[0][0] / 60) if tm3[0][0] is not None else None)
        out["hotels"][name] = h
json.dump(out, open(OUT, "w"), indent=1, ensure_ascii=False)
print("stops", len(out["stops"]), "things", len(out["things"]), "hotels", sum(h["found"] for h in out["hotels"].values()), "/", len(out["hotels"]))
