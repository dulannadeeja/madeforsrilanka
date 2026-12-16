"""Fair flag definitions and the health score (share of Layer A answers with no flag).
hardDay (builder): slow traveller or young family with a Hard day.
  Fair: only a slow traveller on a trip NOT listed for slow with a Hard day (Rapids, Peaks & Mist and the like).
  Why: children under 5 'keep as it is' (decisions.md line 1158); a slow traveller who answers the pace
  question sees hard climbs unless they tick 'no hard climbs' (line 1194). Layer A answers the pace question with no ticks.
okMonth (builder): an OK month while a great main-feeling trip for the group exists, at ANY nights.
  Fair: only when one of those great trips could be set to the asked nights (half to double its own nights, lines 1160 and 1199)."""
import json, os, pandas as pd
from load import A, ANS
a = A(); cat = json.load(open(os.path.join(ANS, 'catalog.json')))['trips']
fl = a.fl.str.split(',')
def has(f): return fl.apply(lambda x: any(y == f or y.startswith(f + ':') for y in x))
def alt_fits(row_fl, asked):
    for y in row_fl:
        if y.startswith('okMonth:'):
            return any(cat[t]['nights'] * 0.5 <= asked <= cat[t]['nights'] * 2 for t in y[8:].split('+') if t in cat)
    return False
ok_b = has("okMonth")
ok_f = ok_b & pd.Series([alt_fits(x, n) for x, n in zip(fl, a.asked)], index=a.index)
hd_b = has('hardDay'); hd_f = hd_b & (a.kind == 'slow') & has('notListed')
hd_g = hd_b & (a.kind.isin(['slow', 'family-u5']))   # the guide's and the travel agent's reading
for name, b, f in [('okMonth', ok_b, ok_f), ('hardDay', hd_b, hd_f)]:
    print(f"{name}: builder {int(b.sum()):,} (7-16 n {int((b & a.real).sum()):,}) -> fair {int(f.sum()):,} (7-16 n {int((f & a.real).sum()):,})")
print(f"hardDay, experts' reading (slow + under 5): {int(hd_g.sum()):,} (7-16 n {int((hd_g & a.real).sum()):,})")
FLAGS = ['notListed', 'familyTrip', 'okMonth', 'mainNotTile', 'stretched', 'cut', 'manyOneNight', 'hardDay', 'longDay']
anyf = {f: has(f) for f in FLAGS}
def clean(over):
    m = None
    for f in FLAGS:
        x = over.get(f, anyf[f]); m = x if m is None else (m | x)
    return ~m
# For information only: 'stretched' fires over 1.5x, but Dulan allows up to double (line 1160), so over 2x never happens.
st_f = has('stretched') & (a.nights > a.own * 2)
variants = {'builder': {}, 'fair hardDay + okMonth': {'okMonth': ok_f, 'hardDay': hd_f},
            '+ stretched over 2x only (information)': {'okMonth': ok_f, 'hardDay': hd_f, 'stretched': st_f}}
print('stretched: builder', int(has('stretched').sum()), '| over 2x', int(st_f.sum()), '| exactly 2x', int((a.nights == a.own * 2).sum()), '| 7-16 n stretched', int((has('stretched') & a.real).sum()), 'of', int(a.real.sum()))
a['kind2'] = a.kind
rows = []
for v, over in variants.items():
    c = clean(over)
    rows.append((v, c.mean(), c[a.real].mean(), a[c].groupby('kind2').size() / a.groupby('kind2').size(),
                 a[c & a.real].groupby('kind2').size() / a[a.real].groupby('kind2').size(),
                 a[c].groupby('mon').size() / a.groupby('mon').size()))
for v, al, re, byk, byk_r, bym in rows:
    print(f"\n{v}: health all {al:.1%} | 7-16 n {re:.1%}")
    print('  by group kind (all | 7-16):', {k: f"{byk.get(k, 0):.0%} | {byk_r.get(k, 0):.0%}" for k in byk.index})
    print('  by month (all):', {k: f"{bym.get(k, 0):.0%}" for k in ['none','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']})
