"""Fit faults: short family trips, Tea first for families, Adventure first at 5-9 nights, long family asks, who-for lists."""
import json, os
from load import A, ANS
a = A(); cat = json.load(open(os.path.join(ANS, 'catalog.json')))['trips']
main = {t: v['main'] for t, v in cat.items()}
def both(m, label): print(f"{label}: all {int(m.sum()):,} | 7-16 n {int((m & a.real).sum()):,}")
fam = a.kind.str.startswith('family'); young = a.kind.isin(['family-u5', 'family-5-12', 'family-mix'])
f1 = a.g == 'family-5-12-2+2'
# short family trips
both(fam & a.asked.isin([3, 4]), 'families asking 3-4 nights (12 types)')
print('  family-5-12 3-4 n trips:', a[f1 & a.asked.isin([3,4])].trip.value_counts().to_dict(), '| notes', a[f1 & a.asked.isin([3,4])].note.value_counts().to_dict())
s = f1 & a.asked.between(3, 7)
print('  family-5-12, 3-7 n: manyOneNight', int((s & a.fl.str.contains('manyOneNight')).sum()), 'of', int(s.sum()))
print('  family-5-12, 3-7 n, manyOneNight trips', a[s & a.fl.str.contains('manyOneNight')].trip.value_counts().to_dict())
b = f1 & (a.tiles == 'beach') 
print('  family-5-12 Beach only: main not beach', int((b & (a.trip.map(main) != 'beach')).sum()), 'of', int(b.sum()))
print('  calm short trips who-for:', {t: cat[t]['whoFor'] for t in ['beach-romance', 'culture-temples', 'hills-sea-breeze', 'tea-hills-trains']})
# Tea first, families
tea = f1 & (a['first'] == 'tea')
print('family-5-12 Tea first: trip main is not tea', int((tea & (a.trip.map(main) != 'tea')).sum()), 'of', int(tea.sum()), '| 7-16:', int((tea & a.real & (a.trip.map(main) != 'tea')).sum()), 'of', int((tea & a.real).sum()))
both(fam & (a['first'] == 'tea') & (a.trip.map(main) != 'tea'), '  12 family types, Tea first, no tea trip')
print('  tea-main trips and who-for:', {t: cat[t]['whoFor'] for t in cat if main[t] == 'tea'})
print('  family-5-12 Tea first trips (7-16):', a[tea & a.real].trip.value_counts().head(5).to_dict())
# Adventure first, 5-9 nights, non-family
nf = ~fam
adv = nf & (a['first'] == 'adv') & a.asked.between(5, 9)
print('non-family Adventure first 5-9 n:', int(adv.sum()), '| trip main not adv', int((adv & (a.trip.map(main) != 'adv')).sum()))
adv2 = nf & (a['first'] == 'adv') & a.asked.between(10, 14)
print('non-family Adventure first 10-14 n:', int(adv2.sum()), '| trip main not adv', int((adv2 & (a.trip.map(main) != 'adv')).sum()))
print('  adv-main trips:', {t: (cat[t]['nights'], cat[t]['whoFor']) for t in cat if main[t] == 'adv'})
# long family asks
both(fam & a.asked.between(29, 35), 'families asking 29-35 n'); print('  their nights', a[fam & a.asked.between(29, 35)].nights.value_counts().to_dict(), a[fam & a.asked.between(29,35)].note.value_counts().to_dict())
lf = fam & a.asked.between(16, 35)
print('families 16-35 n:', int(lf.sum()), a[lf].trip.value_counts().head(4).to_dict())
# who-for lists (friends, solo)
nl = a.fl.str.contains('notListed')
for k in ['friends', 'solo']:
    g = a.g == ('friends-4' if k == 'friends' else 'solo')
    print(f"{k}: notListed {int((g & nl).sum())} of {int(g.sum())} | 7-16 {int((g & nl & a.real).sum())} of {int((g & a.real).sum())} | trips 7-16 {a[g & nl & a.real].trip.value_counts().head(6).to_dict()}")
print('Elephants & Sandcastles to couples/slow:', int((a.trip == 'summer-family').sum() and ((a.trip == 'summer-family') & a.kind.isin(['couple', 'slow'])).sum()))
# realistic-length views (7-16 nights)
y = a.kind.isin(['family-u5', 'family-5-12', 'family-mix'])
both(y & a.asked.between(5, 7) & a.fl.str.contains('manyOneNight'), 'young families 5-7 n with mostly 1-night stops (9 types)')
both(y & (a.asked == 7) & a.fl.str.contains('manyOneNight'), 'young families asked exactly 7 n, mostly 1-night stops')
bf = f1 & (a['first'] == 'beach') & a.real
print('family-5-12, Beach first, 7-16 n: trip main not beach', int((bf & (a.trip.map(main) != 'beach')).sum()), 'of', int(bf.sum()), a[bf].trip.value_counts().head(5).to_dict())
bf2 = f1 & (a['first'] == 'beach') & a.real & a.mon.isin(['Nov','Dec','Jan','Feb','Mar','Apr'])
print('  same, Nov-Apr:', int((bf2 & (a.trip.map(main) != 'beach')).sum()), 'of', int(bf2.sum()), a[bf2].trip.value_counts().head(4).to_dict())
print('beach-main trips who-for:', {t: cat[t]['whoFor'] for t in cat if main[t] == 'beach'})
adv79 = nf & (a['first'] == 'adv') & a.asked.between(7, 9)
print('non-family Adventure first 7-9 n: trip main not adv', int((adv79 & (a.trip.map(main) != 'adv')).sum()), 'of', int(adv79.sum()))
