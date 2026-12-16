"""Hard add-ons offered on trips made for families or slow travellers (from the trip pages' stay days, ACT)."""
import gzip, os, json, collections
from load import A, ANS
SEED = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'app', 'src', 'db', 'seed')
eff = {}
for f in ['things-new.json', 'things-added.json']:
    d = json.load(open(os.path.join(SEED, f))); d = d.get('experiences', d) if isinstance(d, dict) else d
    for e in (d if isinstance(d, list) else []): eff[e['id']] = e.get('effort')
for e in json.load(open(os.path.join(SEED, 'mockup-data.json')))['EXP']: eff.setdefault(e['id'], e.get('e'))
cat = json.load(open(os.path.join(ANS, 'catalog.json')))['trips']
fam = {t for t, v in cat.items() if v['whoFor'] == ['families'] or 'family-named' in v['flags']}
slowonly = {t for t, v in cat.items() if 'slow' in v['whoFor'] and 'families' not in v['whoFor']}
hard = collections.defaultdict(set)
for l in gzip.open(os.path.join(ANS, 'ACT.txt.gz'), 'rt'):
    if l.startswith('#'): continue
    L, R = l.rstrip('\n').split(' => '); t, route, day, place = L.split('|')
    for i in R.split('|')[1].split('+'):
        if i.startswith('a:') and eff.get(i[2:]) == 'Hard': hard[t].add(f"{i[2:]} ({route} {day})")
print('missing effort:', sorted({i for i in eff if eff[i] is None})[:10])
print('Hard add-ons on family trips:'); [print(' ', t, sorted(hard[t])) for t in sorted(fam) if hard[t]]
print('Hard add-ons on slow-listed trips:'); [print(' ', t, sorted(hard[t])) for t in sorted(slowonly) if hard[t]]
print('trips with any Hard add-on:', len([t for t in hard if hard[t]]), '| placements:', sum(len(v) for v in hard.values()))
a = A()
for t in sorted(fam | slowonly):
    if hard[t]:
        print(f"  answers on {t}: young families {int(((a.trip==t) & a.kind.isin(['family-u5','family-5-12','family-mix'])).sum())}, slow {int(((a.trip==t) & (a.kind=='slow')).sum())}")
