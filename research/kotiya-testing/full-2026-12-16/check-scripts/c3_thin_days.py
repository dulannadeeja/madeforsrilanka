"""Thin stay days (Dulan's question, 2026-12-16): summer routes vs main routes, and how many answers reach them."""
import gzip, os, collections
from load import A, ANS
rows = []
for l in gzip.open(os.path.join(ANS, 'ACT.txt.gz'), 'rt'):
    if l.startswith('#'): continue
    L, R = l.rstrip('\n').split(' => ')
    trip, route, day, place = L.split('|'); n, ids, m0, m1 = R.split('|')
    rows.append(dict(trip=trip, route=route, day=day, place=place, n=int(n), ids=[i for i in ids.split('+') if i and i != '-']))
print('stay days', len(rows))
for r in ['main', 's', 'w']:
    rr = [x for x in rows if x['route'] == r]
    print(f"route {r}: {len(rr)} stay days, 0 choices {sum(x['n']==0 for x in rr)}, 1 choice {sum(x['n']==1 for x in rr)}, avg choices {sum(x['n'] for x in rr)/len(rr):.1f}")
FULL_DAY = {'kitulgala-canyoning', 'horton-plains', 'ella-rock', 'yala', 'sinharaja', 'bundala', 'arugam-bay-surf'}  # a full day on its own (guide)
best = collections.defaultdict(int)
for x in rows:
    if x['route'] != 's': best[x['place']] = max(best[x['place']], x['n'])
thin = [x for x in rows if x['n'] <= 1 and not (x['ids'] and x['ids'][0][2:] in FULL_DAY)
        and not (x['trip'] == 'culture-calm' and x['place'] == 'trinco')]  # the Trincomalee Ayurveda days are full (guide)
print('thin days (0-1 choice, not a full-day thing, not the Ayurveda days):', len(thin), '| on summer routes:', sum(x['route']=='s' for x in thin))
for x in thin: print(f"  {x['trip']} {x['route']} {x['day']} {x['place']}: {x['n']} ({'+'.join(x['ids']) or 'nothing'}); best main route at this place: {best[x['place']]}")
thin_s = {x['trip'] for x in thin if x['route'] == 's'}
a = A()
reach = a[(a.route == 's') & a.trip.isin(thin_s)]
print('answers on a summer route with a thin stay day:', len(reach), '| 7-16 n', int(reach.real.sum()))
print(reach.trip.value_counts().to_dict())
tm = {(x['trip'], x['route']) for x in thin}
m = [ (t, r) in tm for t, r in zip(a.trip, a.route)]
print('answers on any route with a thin stay day:', sum(m), '| 7-16 n', int(a[m].real.sum()))
