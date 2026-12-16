"""Load the saved Layer A and B answers into pandas tables.
Cache goes to $KX_CACHE (default /tmp/kx-cache), never into the repo."""
import gzip, glob, os, pandas as pd
HERE = os.path.dirname(os.path.abspath(__file__))
ANS = os.path.join(HERE, '..', 'answers')
CACHE = os.environ.get('KX_CACHE', '/tmp/kx-cache')
os.makedirs(CACHE, exist_ok=True)
COLS = ['trip','route','nights','own','note','stops','ones','hard','long','longest','price','fl']

def kind(g):
    # couple, honeymoon, solo, friends, slow, family-u5, family-5-12, family-teen, family-mix
    if g.startswith('family-'): return 'family-' + g.split('-')[1].replace('5', '5-12') if g.split('-')[1] == '5' else 'family-' + g.split('-')[1]
    return g.split('-')[0]

YOUNG = {'family-u5', 'family-5-12', 'family-mix'}

def _rows(pattern, left):
    for f in sorted(glob.glob(os.path.join(ANS, pattern))):
        for l in gzip.open(f, 'rt'):
            if l.startswith('#'): continue
            L, R = l.rstrip('\n').split(' => ')
            yield L.split('|') + R.split('|')

def A():
    p = os.path.join(CACHE, 'A.pkl')
    if os.path.exists(p): return pd.read_pickle(p)
    rows = [r[:4] + r[4:16] + [''] * (16 - len(r)) for r in _rows('A-part-*.txt.gz', 4)]
    d = pd.DataFrame(rows, columns=['g','tiles','mon','asked'] + COLS)
    for c in ['asked','nights','own','stops','ones','hard','long','price']: d[c] = d[c].astype(int)
    d['longest'] = d['longest'].astype(float)
    d['first'] = d.tiles.str.split('+').str[0]
    d['kind'] = d.g.map(kind)
    d['real'] = d.asked.between(7, 16)   # realistic lengths (travel agent)
    d.to_pickle(p); return d

def B():
    cols = ['row','g','tiles','mon','nights_asked','pace','level','chip','need'] + COLS + \
           ['page','book','chOn','chNot','chNone','tripNoChips','tripNoNeed']
    rows = list(_rows('B-part-00.txt.gz', 9))
    d = pd.DataFrame([r + [''] * (len(cols) - len(r)) for r in rows], columns=cols)
    for c in ['nights_asked','nights','own','stops','ones','hard']: d[c] = d[c].astype(int)
    return d

if __name__ == '__main__':
    a = A(); print(len(a)); print(a.head()); print(a.kind.value_counts())
    b = B(); print(len(b)); print(b.head(3).T)
