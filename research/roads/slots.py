"""Step 3 (decisions.md 2026-12-06): a time slot for each thing to do, from its own "Best time" hint or timeline.
Samples until the owner checks them. Writes app/src/db/seed/slots.json: id -> [slot, other slot or null, fixed 0/1].
Run from the repository root: python3 research/roads/slots.py"""
import json, re

APP = "app/src/db/seed/"
D = json.load(open(APP + "mockup-data.json"))
N = json.load(open(APP + "things-new.json"))
SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"]
# A fixed time: a gate opening, a boat, a train, a ceremony or a show (it cannot move inside the day).
FIXED = {"yala", "whales", "train", "tooth", "adams-peak", "kandy-dance-show", "pinnawala", "esala-perahera", "balloon", "trinco-whales", "rekawa-turtle-watch"}

def word(s):
    s = s.lower()
    if re.search(r"sunrise|early morning|2:00|dawn", s): return "sunrise"
    if re.search(r"lunch|midday|\bnoon\b|feeding", s): return "midday"
    if re.search(r"afternoon|14:00", s): return "afternoon"
    if re.search(r"evening|sunset|night|17:00|18:00", s): return "evening"
    if re.search(r"morning|10:00|any", s): return "morning"
    return None

def clock(t):
    m = re.match(r"(\d+):(\d+)", t)
    if not m: return word(t)
    h = int(m[1])
    return "sunrise" if h < 7 else "morning" if h < 11 else "midday" if h < 14 else "afternoon" if h < 17 else "evening"

out = {"_": "id: [slot, other slot or null, fixed 1/0]. Slots: sunrise (before 7), morning (7-11), midday (11-14), afternoon (14-17), evening (from 17). From each thing's own hint; samples until the owner checks (decisions.md 2026-12-06)"}
for x in D["EXP"]:
    st = (D["EXD"].get(x["id"]) or {}).get("st") or []
    out[x["id"]] = [clock(st[0][0]) if st else "morning", None, int(x["id"] in FIXED)]
for x in N["experiences"]:
    tip = (x.get("details") or {}).get("tip") or ""
    m = re.search(r"Best time:\s*([^.]*)", tip)
    parts = re.split(r"\bor\b|\bto\b", m[1]) if m else ["morning"]
    a = word(parts[0]) or "morning"
    b = next((w for w in (word(p) for p in parts[1:]) if w and w != a), None)
    out[x["id"]] = [a, b, int(x["id"] in FIXED)]
out["train"] = ["morning", None, 1]  # leaves Nanu Oya late morning; the drive there is first
out["yala"] = ["sunrise", "afternoon", 1]  # safaris run 6 am and 2:30 pm
out["udawalawe"] = ["sunrise", "afternoon", 0]  # morning and afternoon safaris
assert all(v[0] in SLOTS and (v[1] in SLOTS or v[1] is None) for k, v in out.items() if k != "_")
open(APP + "slots.json", "w").write(json.dumps(out, indent=1) + "\n")
print(len(out) - 1, {s: sum(1 for k, v in out.items() if k != "_" and v[0] == s) for s in SLOTS})
