const fs = require('fs'), D = process.argv[2];
const J = [1, 2, 3, 4].flatMap((i) => JSON.parse(fs.readFileSync(`${D}/judged-${i}.json`, 'utf8')));
const R = JSON.parse(fs.readFileSync(`${D}/runs.json`, 'utf8')), P = JSON.parse(fs.readFileSync(`${D}/personas.json`, 'utf8'));
const pct = (a, b) => `${a}/${b} (${Math.round(100 * a / b)}%)`;
const out = { n: J.length };
for (const k of ['typical', 'hard']) { const G = J.filter((x) => x.kind === k);
  out[k] = { pass: pct(G.filter((x) => x.pass).length, G.length), strict: pct(G.filter((x) => x.strictPass).length, G.length),
    homeAnyFits: pct(G.filter((x) => x.homeAnyFits).length, G.length), picksWantedAvg: +(G.reduce((a, x) => a + (x.picksWanted || 0), 0) / G.length).toFixed(2),
    quote: ['yes', 'maybe', 'no'].map((q) => q + ' ' + G.filter((x) => x.wouldAskQuote === q).length).join(', '), couldNotSayHurt: G.filter((x) => x.couldNotSayHurt).length }; }
const db = J.filter((x) => (x.dealBreakersShown || []).length); out.dealBreakers = db.map((x) => `${x.id}: ${x.dealBreakersShown.map((d) => d.where + ' — ' + d.item).join('; ')}`);
const mh = J.flatMap((x) => x.mustHaves || []); out.mustHaveVerdicts = ['met', 'notMet', 'notShown'].map((v) => v + ' ' + mh.filter((m) => m.verdict === v).length).join(', ');
const trips = {}; R.forEach((r) => trips[r.planner.trip] = (trips[r.planner.trip] || 0) + 1); out.plannerTrips = trips;
out.fails = J.filter((x) => !x.pass).map((x) => `${x.id} [${R.find((r) => r.id === x.id).planner.trip}] ${x.topProblem}`);
out.picksBad = J.filter((x) => (x.picksBad || []).length).map((x) => `${x.id}: ${x.picksBad.join('; ')}`);
if (fs.existsSync(`${D}/judged-check.json`)) { const C = JSON.parse(fs.readFileSync(`${D}/judged-check.json`, 'utf8'));
  out.judgeAgreement = C.map((c) => { const a = J.find((x) => x.id === c.id); return `${c.id} pass ${a.pass}/${c.pass} strict ${a.strictPass}/${c.strictPass}`; }); }
console.log(JSON.stringify(out, null, 1));
