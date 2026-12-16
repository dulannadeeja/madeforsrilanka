import pickle,collections
R=pickle.load(open('A.pkl','rb'))
fam=lambda g:g.startswith('family')
# 1 hard day by group type
c=collections.Counter();t=collections.Counter()
for r in R:
    t[r['g']]+=1
    if r['hard']>0:c[r['g']]+=1
for g in t: print(g,c[g],t[g],round(100*c[g]/t[g],1))
# hard-day trips for young families
ct=collections.Counter()
for r in R:
    if r['g'].startswith('family-u5-2+2') and r['hard']>0: ct[(r['trip'],r['route'])]+=1
print(ct.most_common(15))
# by tripset: trips with hard
tt=collections.Counter(); th=collections.Counter()
for r in R:
    if r['g']=='family-5-12-2+2':
        tt[r['trip']]+=1
        if r['hard']>0: th[r['trip']]+=1
for k,v in tt.most_common(): print(k,v,th[k])
