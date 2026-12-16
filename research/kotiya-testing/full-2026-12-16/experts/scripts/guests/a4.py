import pickle,collections
R=pickle.load(open('A.pkl','rb'))
# restrict to one rep group per behaviour: couple, family-5-12-2+2, solo
def sel(g): return [r for r in R if r['g']==g]
for g in ['couple','family-5-12-2+2','slow-2','honeymoon']:
    S=sel(g)
    L=[r for r in S if r['asked']>=29]
    c=collections.Counter((r['trip'],r['own'],r['nights'],r['note']) for r in L)
    print(g,len(L),'closest',sum(1 for r in L if r['note']=='closest'))
    for k,v in c.most_common(8):print('  ',k,v)
# stretch >=1.8x
for g in ['couple','family-5-12-2+2']:
    S=sel(g)
    st=[r for r in S if r['nights']/r['own']>=1.8]
    print(g,'stretch>=1.8x',len(st),'of',len(S))
    print(collections.Counter((r['trip'],r['own']) for r in st).most_common(6))
    st=[r for r in S if r['asked']>=21 and r['own']<=14]
    print(' asked>=21 and own<=14',len(st),'of',len([r for r in S if r['asked']>=21]))
# night note types
for g in ['couple','family-5-12-2+2']:
    print(g,collections.Counter(r['note'] for r in sel(g)))
