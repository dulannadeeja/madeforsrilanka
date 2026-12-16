import pickle,gzip,collections
R=pickle.load(open('A.pkl','rb'))
A={(r['g'],r['tiles'],r['mon'],r['asked']):r for r in R}
rows=[]
for l in gzip.open('/home/user/madeforsrilanka/research/kotiya-testing/full-2026-12-16/answers/B-part-00.txt.gz','rt'):
    if l.startswith('#'):continue
    L,Rr=l.rstrip('\n').split(' => ');p=L.split('|');q=Rr.split('|')
    rows.append(dict(g=p[1],tiles=p[2],mon=p[3],asked=int(p[4]),pace=p[5],trip=q[0],nights=int(q[2]),stops=int(q[5]),ones=int(q[6]),hard=int(q[7])))
res=collections.defaultdict(lambda:[0,0,0,0,0,0])
for b in rows:
    a=A.get((b['g'],b['tiles'],b['mon'],b['asked']))
    if not a: continue
    for key in ('fewer','noclimb','easy'):
        if key in b['pace'].split('+'):
            x=res[key]; x[0]+=1; x[1]+= (b['trip']!=a['trip']); x[2]+=b['stops']-a['stops']; x[3]+=b['ones']-a['ones']; x[4]+=b['hard']-a['hard']; x[5]+=(b['stops']<a['stops'])
for k,v in res.items(): print(k,'n',v[0],'trip changed',v[1],'avg stops delta',round(v[2]/v[0],2),'avg 1-night delta',round(v[3]/v[0],2),'avg hard delta',round(v[4]/v[0],2),'fewer stops',v[5])
# only fewer: young family types vs others
n=0
