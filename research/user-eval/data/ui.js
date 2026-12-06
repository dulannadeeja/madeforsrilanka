// Load each guest's planner answers in the real app (phone size) and save what the result screen says.
const { chromium } = require('playwright'); const fs = require('fs');
const [,, ansF, runsF, outF, limit] = process.argv;
const A = JSON.parse(fs.readFileSync(ansF, 'utf8')), R = JSON.parse(fs.readFileSync(runsF, 'utf8'));
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const out = []; const errs = [];
  for (const g of A.slice(0, Number(limit) || A.length)) {
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(g.id + ' ' + e.message));
    await p.goto('http://localhost:3000/'); await p.evaluate((a) => localStorage.setItem('mfsl-kotiya', JSON.stringify(a)), { ...g.planner, level: g.planner.level ?? 'Boutique', do: [] });
    await p.goto('http://localhost:3000/plan'); await p.waitForTimeout(1500);
    const txt = (await p.locator('body').innerText()).replace(/\s+\n/g, '\n').slice(0, 2500);
    const r = R.find((x) => x.id === g.id), same = !!r && txt.includes(r.planner.name);
    if (out.length < 12) await p.screenshot({ path: `${process.env.SHOTS}/${g.id}.png`, fullPage: true });
    out.push({ id: g.id, tripShownMatchesEngine: same, screenText: txt });
    await p.close();
  }
  fs.writeFileSync(outF, JSON.stringify(out, null, 1));
  console.log('pages', out.length, 'trip name matches engine', out.filter((x) => x.tripShownMatchesEngine).length, 'page errors', errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); })();
