"""Faults: slow travellers get trips not listed for them (Rapids, Peaks & Mist); young families and the Hard day.
Counts per group type (sizes give the same trips, Layer C = 0) and over all types; 'real' = asked 7-16 nights."""
from load import A, YOUNG
a = A()
def both(m, label):
    print(f"{label}: all {int(m.sum()):,} | 7-16 n {int((m & a.real).sum()):,}")
slow2 = a.g == 'slow-2'
print('slow-2 answers', int(slow2.sum()), '| at 7-16:', int((slow2 & a.real).sum()))
nl = a.fl.str.contains('notListed')
both(slow2 & nl, 'slow-2 notListed')
both((a.kind == 'slow') & nl, 'slow (4 types) notListed')
both(slow2 & nl & (a.hard > 0), 'slow-2 notListed with a Hard day')
rap = slow2 & (a.trip == 'rapids-peaks-mist')
both(rap, 'slow-2 Rapids, Peaks & Mist'); both(rap & (a.hard > 0), '  ... with a Hard day')
both(rap & (a['first'] == 'adv'), '  ... with Adventure first')
print('slow-2 notListed trips (7-16):', a[slow2 & nl & a.real].trip.value_counts().head(8).to_dict())
print('slow-2 notListed by first tile (7-16):', a[slow2 & nl & a.real]['first'].value_counts().to_dict())
print('slow-2 Adventure first (7-16) trips:', a[slow2 & a.real & (a['first']=='adv')].trip.value_counts().head(6).to_dict())
print('Rapids for slow by month:', a[rap].mon.value_counts().to_dict())
print()
for k in ['family-u5', 'family-5-12', 'family-mix', 'family-teen']:
    g = a.g == k + '-2+2'
    print(k, '2+2: Hard day', int((g & (a.hard > 0)).sum()), 'of', int(g.sum()), '| 7-16:', int((g & a.real & (a.hard > 0)).sum()), 'of', int((g & a.real).sum()))
fy = a.g == 'family-5-12-2+2'
print('family-5-12 trips with Hard (all):', a[fy & (a.hard > 0)].trip.value_counts().to_dict())
print('family-5-12 full-island:', int((fy & (a.trip=='full-island')).sum()), '7-16:', int((fy & a.real & (a.trip=='full-island')).sum()))
young = a.kind.isin(YOUNG)
both(young & (a.hard > 0), '9 young-family types with a Hard day')
both((a.kind=='slow') & (a.hard > 0), '4 slow types with a Hard day')
both(a.fl.str.contains('hardDay'), 'hardDay flag')
fu = (a.g == 'family-u5-2+2') & (a.trip == 'full-island')
both(fu & (a.stops - 1 >= 7), 'family-u5-2+2 on Two Weeks in Paradise with 7+ hotel changes')
