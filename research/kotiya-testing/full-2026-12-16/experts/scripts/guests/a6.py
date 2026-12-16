import pickle,collections
R=pickle.load(open('A.pkl','rb'))
T={'ayurveda-retreat','slow-coast-healing','culture-calm','winter-sun','ayurveda-beach'}
for g in ['couple','honeymoon','family-5-12-2+2','solo','slow-2']:
    S=[r for r in R if r['g']==g and 'ayur' in r['tiles'].split('+')]
    first=[r for r in S if r['tiles'].split('+')[0]=='ayur']; second=[r for r in S if r['tiles'].split('+')[0]!='ayur']
    f=sum(1 for r in first if r['trip'] in T); s=sum(1 for r in second if r['trip'] in T)
    print(g,'ayur first',len(first),'cure trip',f,'| ayur not first',len(second),'cure trip',s, round(100*s/len(second),1))
    c=collections.Counter(r['trip'] for r in first if r['trip'] not in T); print('   first, non-cure trips:',c.most_common(5))
# by nights for couple ayur first
S=[r for r in R if r['g']=='couple' and r['tiles'].split('+')[0]=='ayur']
for n in (7,8,9,10,14,21,28):
    t=[r for r in S if r['asked']==n]
    print(n,collections.Counter(r['trip'] for r in t).most_common(4))
