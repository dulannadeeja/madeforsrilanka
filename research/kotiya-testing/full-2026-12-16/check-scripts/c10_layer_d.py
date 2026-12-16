"""Layer D (80 real-life groups): the example answers the experts quote."""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'layer-d', 'groups-result.json')))
g = {x['id']: x for x in D}
def show(i, keys=('trip', 'nights', 'asked', 'nightsNote', 'hotelChanges', 'oneNightStops', 'hardDays', 'why')):
    x = g[i]; a = x['answers']
    print(i, '|', {k: a.get(k) for k in ('who', 'ages', 'mon', 'len', 'feel', 'pace', 'sp', 'needs')}, '=>', {k: x.get(k) for k in keys})
for i in ['G80', 'G73', 'G70', 'G56', 'G08', 'G24', 'G06', 'G26', 'G04', 'G29', 'G16', 'G09', 'G13', 'G19', 'G37', 'G59', 'G74', 'G36', 'G46', 'G15', 'G31']: show(i)
step = [x for x in D if 'stepfree' in (x['answers'].get('needs') or []) or 'stepfree' in (x['answers'].get('sp') or [])]
print('step-free groups', len(step), '| with a Hard day', sum(bool(x['hardDays']) for x in step), [x['id'] for x in step if x['hardDays']])
fam = [x for x in D if x['answers']['who'] == 'family']
print('family groups', len(fam), '| with a Hard day', sum(bool(x['hardDays']) for x in fam))
dive = [x for x in D if 'diving' in (x['answers'].get('sp') or [])]
print('diving groups', len(dive), '| "no trip has it"', sum('diving' in x['chips']['none'] for x in dive))
lost = [x['id'] for x in D if x['answers'].get('feel') and x['answers']['feel'][0] not in (x['why'] or {}).get('tiles', [])]
print('first tile not in the reasons:', len(lost), lost)
print('price same everywhere:', sum(x['sameEverywhere'] for x in D), 'of', len(D))
