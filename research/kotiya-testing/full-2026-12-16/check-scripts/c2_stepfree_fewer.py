"""Layer B (pairwise): does 'Step-free room' or 'Fewer hotel changes' change the plan?"""
from load import A, B
b = B(); a = A()
sf = b.need == 'stepfree'
noc = b.pace.str.contains('noclimb') | b.pace.str.contains('easy')
print('step-free answers', int(sf.sum()), '| with a Hard day', int((sf & (b.hard > 0)).sum()))
print('step-free without no-climb/easy', int((sf & ~noc).sum()), '| of those with a Hard day', int((sf & ~noc & (b.hard > 0)).sum()))
print('step-free with no-climb/easy and a Hard day', int((sf & noc & (b.hard > 0)).sum()))
print('trip without the need differs:', int((b.trip != b.tripNoNeed).sum()))
print('step-free, Hard day, 7-16 nights asked:', int((sf & (b.hard > 0) & b.nights_asked.between(7, 16)).sum()), 'of', int((sf & b.nights_asked.between(7,16)).sum()))
print('step-free Hard day trips:', b[sf & (b.hard > 0)].trip.value_counts().head(6).to_dict())
print('step-free Hard day groups:', b[sf & (b.hard > 0)].g.value_counts().head(23).to_dict())
# Fewer hotel changes vs the same answer in Layer A (pace none, Boutique, no chip)
f = b[b.pace.str.contains('fewer')].copy()
k = a.set_index(['g', 'tiles', 'mon', 'asked'])[['trip', 'stops', 'ones']]
f = f.join(k, on=['g', 'tiles', 'mon', 'nights_asked'], rsuffix='_A')
f = f[f.trip_A.notna()]
print('fewer: matched in A', len(f), '| fewer stops', int((f.stops < f.stops_A).sum()), '| fewer 1-night stops', int((f.ones < f.ones_A).sum()),
      '| other trip', int((f.trip != f.trip_A).sum()), '| same or worse stops', int((f.stops >= f.stops_A).sum()))
print('chips: no trip has it', b[b.chNone != '-'].chNone.value_counts().to_dict(), '| chip rows', b.chip.value_counts().to_dict())
print('B with no-climb or easy ticked:', int(noc.sum()), '| with a Hard day', int((noc & (b.hard > 0)).sum()), '| without a tick, with a Hard day', int((~noc & (b.hard > 0)).sum()))
