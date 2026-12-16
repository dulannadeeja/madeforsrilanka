import gzip,glob,json,re,collections,pickle
rows=[]
for f in sorted(glob.glob('/home/user/madeforsrilanka/research/kotiya-testing/full-2026-12-16/answers/A-part-*.txt.gz')):
    for l in gzip.open(f,'rt'):
        if l.startswith('#'): continue
        l=l.rstrip('\n')
        L,R=l.split(' => ')
        g,t,m,n=L.split('|'); r=R.split('|')
        rows.append(dict(g=g,tiles=t,mon=m,asked=int(n),trip=r[0],route=r[1],nights=int(r[2]),own=int(r[3]),note=r[4],stops=int(r[5]),ones=int(r[6]),hard=int(r[7]),long=int(r[8]),longest=float(r[9]),price=int(r[10]),flags=r[11].split(',') if len(r)>11 and r[11] else []))
pickle.dump(rows,open('A.pkl','wb'))
print(len(rows))
