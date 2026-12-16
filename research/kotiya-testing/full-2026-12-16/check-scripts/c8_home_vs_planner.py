"""Home vs planner: the differences, and how many come from the Christmas trip (home Best fit) that real home never shows first to families."""
import gzip, os, collections
from load import ANS
d = []
for l in gzip.open(os.path.join(ANS, 'HP-part-00.txt.gz'), 'rt'):
    if l.startswith('#'): continue
    L, R = l.rstrip('\n').split(' => '); g, tiles, mon = L.split('|'); home, plan, same = [x.strip() for x in R.split('|')]
    d.append((g, tiles, mon, home.split('@')[0], plan.split(',')[0], same))
diff = [x for x in d if x[5] == 'diff']
print('compares', len(d), '| differ', len(diff))
k = collections.Counter('family' if x[0].startswith('family') else x[0].split('-')[0] for x in diff); print(dict(k))
fam = [x for x in d if x[0].startswith('family')]; fd = [x for x in fam if x[5] == 'diff']
xm = [x for x in fd if x[3] == 'christmas']
print('family compares', len(fam), '| differ', len(fd), '| of them home Best fit = Christmas', len(xm))
# real home answers: is Christmas ever the first Best fit for families?
n = c = cx = 0
for l in gzip.open(os.path.join(ANS, '1a-home.txt.gz'), 'rt'):
    if l.startswith('#'): continue
    L, R = l.rstrip('\n').split(' => ')
    if L.split('|')[1] == 'families':  # tiles|group|season pill => Best fit, ...
        n += 1; c += R.split(',')[0].strip() == 'christmas'; cx += 'christmas' in R
print('real home answers for families', n, '| Christmas first', c, '| Christmas anywhere', cx)
print('family differences without Christmas:', len(fd) - len(xm), f'({(len(fd)-len(xm))/len(fam):.1%} of family compares)')
print('top family pairs (home -> planner):', collections.Counter((x[3], x[4]) for x in fd if x[3] != 'christmas').most_common(6))
