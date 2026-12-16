import pickle,collections
R=pickle.load(open('A.pkl','rb')); M=pickle.load(open('M.pkl','rb'))
miss=collections.Counter()
c6=collections.Counter(); c5=collections.Counter(); tot=0
byg=collections.Counter()
for r in R:
    k=(r['trip'],r['route'])
    if k not in M: miss[k]+=1; continue
    d=M[k][1]
    if d>=360: c6[k]+=1; byg[r['g']]+=1
    if d>=330: c5[k]+=1
print('missing',miss)
print('>=6h',sum(c6.values()),c6.most_common())
print('>=5.5h',sum(c5.values()))
print(sorted(byg.items(), key=lambda x:-x[1])[:25])
# among months
mm=collections.Counter()
for r in R:
    k=(r['trip'],r['route'])
    if k in M and M[k][1]>=360: mm[r['mon']]+=1
print(mm)
