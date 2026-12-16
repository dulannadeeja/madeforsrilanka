import json,re,pickle,collections
r=json.load(open('/home/user/madeforsrilanka/research/kotiya-testing/full-2026-12-16/layer-d/groups-result.json'))
def mins(s):
    m=re.search(r'(\d+) h(?: (\d+) min)?',s); return int(m.group(1))*60+int(m.group(2) or 0)
M={}
for x in r:
    k=(x['trip'],x['route'])
    a=[t for t in x['goodToKnow'] if t.startswith('Airport')][0] if any(t.startswith('Airport') for t in x['goodToKnow']) else ''
    arr=re.search(r'about ([^ ]+ h(?: \d+ min)?) on arrival',a); dep=re.search(r'about (\d+ h(?: \d+ min)?) at the end',a)
    lg=[t for t in x['goodToKnow'] if t.startswith('Longest')][0]
    M[k]=(mins(arr.group(1)) if arr else 0, mins(dep.group(1)) if dep else 0, lg, x['name'])
for k,v in sorted(M.items()): print(k,v)
pickle.dump(M,open('M.pkl','wb'))
