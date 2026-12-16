import pickle,collections
R=pickle.load(open('A.pkl','rb'))
S=[r for r in R if r['g']=='family-5-12-2+2']
c=collections.Counter(r['asked'] for r in S if r['note']=='closest'); print(sorted(c.items()))
for g in ['family-teen-2+2','family-u5-2+2','family-mix-2+2']:
    S2=[r for r in R if r['g']==g]
    c=collections.Counter(r['asked'] for r in S2 if r['note']=='closest'); print(g,sum(c.values()),sorted(c.items())[:10])
# families: how many answers cut (nights<own) / shortest asked 3
S=[r for r in R if r['g']=='family-5-12-2+2']
for n in (3,4,5):
    cc=collections.Counter((r['trip'],r['nights'],r['ones'],r['stops']) for r in S if r['asked']==n)
    print(n,cc.most_common(5))
# families 'ones' many one night: flag manyOneNight 
for g in ['family-5-12-2+2','slow-2','couple']:
    S2=[r for r in R if r['g']==g]
    print(g,'manyOne', sum(1 for r in S2 if 'manyOneNight' in r['flags']), len(S2))
# asked 3..6 for family: nights by asked
for g in ['family-u5-2+2']:
    S2=[r for r in R if r['g']==g]
    for n in range(3,8):
        t=[r for r in S2 if r['asked']==n]
        print(n,len(t),'mean hotel changes',round(sum(r['stops']-1 for r in t)/len(t),2),'with>=half one-night',sum(1 for r in t if r['ones']*2>r['stops']))
