"""Month faults: whale trips in May, Culture & Temples in Oct-Dec, the Perahera trip with no month, October beach."""
import json, os
from load import A, ANS
a = A(); cat = json.load(open(os.path.join(ANS, 'catalog.json')))['trips']
M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
def season(t):
    s = cat[t]['season']; return {'great': [M[i] for i in s['great']], 'ok': [M[i] for i in s['ok']]} if s else None
def both(m, label): print(f"{label}: all {int(m.sum()):,} | 7-16 n {int((m & a.real).sum()):,}")
for t in ['wildlife-whales', 'wildlife-birds', 'family-island', 'culture-temples', 'kandy-perahera']: print(t, season(t))
both((a.mon == 'May') & a.trip.isin(['wildlife-whales', 'wildlife-birds']), 'May: Leopards & Whales or Wings & Wild (whales closed May)')
print('  by trip', a[(a.mon == 'May') & a.trip.isin(['wildlife-whales', 'wildlife-birds'])].trip.value_counts().to_dict())
print('  by group (May, these two)', a[(a.mon == 'May') & a.trip.isin(['wildlife-whales','wildlife-birds'])].g.value_counts().head(5).to_dict())
fi = (a.trip == 'family-island') & (a.route == 'main') & a.mon.isin(['May','Jun','Jul','Aug','Sep','Oct'])
both(fi, 'Little Explorers main route in May-Oct (snorkel included, closed May-Oct)')
print('  months', a[fi].mon.value_counts().to_dict())
ct = a.trip == 'culture-temples'
print('Culture & Temples answers', int(ct.sum()), 'by month', a[ct].mon.value_counts().to_dict())
both(ct & a.mon.isin(['Oct','Nov','Dec']), 'Culture & Temples in Oct-Dec')
pr = a.trip == 'kandy-perahera'
print('Perahera trip by month:', a[pr].mon.value_counts().to_dict())
both(pr & (a.mon == 'none'), 'Perahera trip with no month')
print('  by kind', a[pr & (a.mon == 'none')].kind.value_counts().to_dict(), '| by nights asked', a[pr & (a.mon == 'none')].asked.value_counts().sort_index().to_dict())
oc = (a.trip == 'family-island') & (a.mon == 'Oct')
both(oc, 'Little Explorers in October (snorkel included, closed Oct)')
