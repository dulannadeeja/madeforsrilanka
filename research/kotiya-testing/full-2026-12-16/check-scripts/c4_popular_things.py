"""Popular things (popularity 30+) on how many live trips (included or add-on, any route), from the trip pages' own days (ACT)."""
import gzip, os, json, collections
from load import ANS
SEED = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'app', 'src', 'db', 'seed')
pop = json.load(open(os.path.join(SEED, 'popularity.json')))['scores']
things = {}
for f in ['things-new.json', 'things-added.json']:
    p = os.path.join(SEED, f)
    if os.path.exists(p):
        d = json.load(open(p)); d = d.get('experiences', d) if isinstance(d, dict) else d
        for e in d if isinstance(d, list) else []: things[e['id']] = e
on = collections.defaultdict(set)
for l in gzip.open(os.path.join(ANS, 'ACT.txt.gz'), 'rt'):
    if l.startswith('#'): continue
    L, R = l.rstrip('\n').split(' => ')
    for i in R.split('|')[1].split('+'):
        if ':' in i: on[i[2:]].add(L.split('|')[0])
# B2: things never on Kotiya's trip at all
never = set()
seen = collections.defaultdict(set); ontrip = collections.defaultdict(set)
for f in ['B2-part-00.txt.gz', 'B2-part-01.txt.gz']:
    for l in gzip.open(os.path.join(ANS, f), 'rt'):
        if l.startswith('#'): continue
        L, R = l.split(' => '); st, trip = R.split('|')[:2]; seen[L.split('|')[0]].add(st)
        if st in ('ticked', 'included'): ontrip[L.split('|')[0]].add(trip.strip())
never = {t for t, s in seen.items() if s <= {'notOnTrip', 'notForGroup', 'closed'}}
print('things in B2:', len(seen), '| never ticked or included on Kotiya\'s trip:', len(never))
print('popularity 30+, on 0 or 1 live trips (from the stay days; landing/airport days not listed):')
for t, p in sorted(pop.items(), key=lambda x: -x[1]):
    if p >= 30 and len(on[t]) <= 1:
        print(f"  {t} {p}: trips {sorted(on[t])} | effort {things.get(t, {}).get('effort')} | months {things.get(t, {}).get('months')} | Kotiya's trips with it in B2: {sorted(ontrip[t])}")
