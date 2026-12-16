import pickle,json,collections
R=pickle.load(open('A.pkl','rb'))
d=json.load(open('/home/user/madeforsrilanka/app/src/db/seed/mockup-data.json'))
N={t['slug']:t['n'] for t in d['TRIPS']}
# own nights from answers (some trips have summer routes different) use mode of 'own' seen
own=collections.defaultdict(collections.Counter)
for r in R: own[r['trip']][r['own']]+=1
N2={k:v.most_common(1)[0][0] for k,v in own.items()}
tot=0;fit=0;nofit=0;bygt=collections.Counter()
for r in R:
    for f in r['flags']:
        if f.startswith('okMonth:'):
            tot+=1
            alts=f[8:].split('+')
            ok=any(N2.get(a,N.get(a,0))*0.5<=r['asked']<=N2.get(a,N.get(a,0))*2 for a in alts)
            if ok: fit+=1
            else: nofit+=1
print(tot,fit,nofit,round(100*fit/tot,1))
# answers where the shown trip is ok and flagged AND trip nights equal
