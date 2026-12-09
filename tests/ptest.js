const {chromium}=require('playwright');const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const w of [390,768,900,1280]){console.log('=== '+w);const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',x=>errs.push(x.message));
 const ev=f=>p.evaluate(f);const tap=async s=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(120)};
 await p.goto(U+'#home');await p.waitForTimeout(500);
 ok(await ev(()=>/Plan your kind of trip/.test(document.querySelector('#vibes').textContent)&&!document.querySelector('#vibes .kd-p')&&!document.querySelector('#vibes [data-kdgo]')),'home Kotiya\'s stage: no trips and no button before a pick (Dulan, 2026-12-07)');
 await tap('#vibes [data-kf="wild"]');ok(await ev(()=>document.querySelectorAll('#vibes .kd-p').length===3&&/Leopards at sunrise/.test((document.querySelector('#vibes .kg-q')||document.querySelector('#vibes .kd-say')).textContent)&&/Plan my trip with Kotiya/.test(document.querySelector('#vibes [data-kdgo]').textContent)),'a tile: Kotiya\'s line changes, 3 picks and "Plan my trip with Kotiya" show');
 await tap('#vibes [data-kf="wild"]');
 await tap('header.top [data-go="plan"]');await p.waitForTimeout(300);
 ok(await ev(()=>location.hash==='#plan'&&/Who's coming/.test(document.querySelector('.kspk h1').textContent)),'the header button opens the planner at the start');
 await tap('[data-kans="who"][data-v="couple"]');
 ok(await ev(()=>/A couple/.test(document.getElementById('ksum').textContent)),'summary shows who');
 await tap('[data-kans="hm"][data-v="1"]');ok(await ev(()=>/Congratulations/.test(document.querySelector('.kspk-b').textContent)),'Kotiya reacts');
 await tap('[data-kpdone]');await tap('[data-kans="mon"][data-v="2"]');await tap('[data-kans="len"][data-v="help"]');await tap('[data-kans="hol"][data-v="2"]');
 const ps=await ev(()=>document.querySelector('.ks-p').textContent);ok(/USD 2,695/.test(ps)&&/Boutique hotels for now/.test(ps),'price shows after nights: '+ps);
 await tap('[data-kfeel="beach"]');await tap('[data-kfdone]');await tap('[data-ksp="vegan"]');await tap('[data-kspdone]');await tap('[data-kdodone]');await tap('[data-kans="level"][data-v="Boutique"]');
 ok(await ev(()=>{const g=document.querySelector('.kgood');return !!g&&/You told us: vegan or vegetarian food/.test(g.textContent)&&/Longest drive on the trip: .+ to .+, about /.test(g.textContent)&&/Airport drives?: about /.test(g.textContent)&&/most have a pool/.test(g.textContent)&&g.querySelector('li.on')&&/Vegan/.test(g.querySelector('li.on').textContent)}),'Good to know box: need told, longest drive, pool line');
 const r=await ev(()=>[document.querySelector('.kr-t').textContent,document.querySelector('.kr-p').textContent,document.querySelector('.ks-p b').textContent]);
 ok(r[0]==='Honeymoon Bliss · 10 nights'&&r[1].startsWith(r[2])&&r[2]==='USD 2,695','result + summary agree: '+r.join(' | '));
 await tap('.ks-r[data-kedit="level"]');ok(await ev(()=>!!document.querySelector('[data-kans="level"]')),'tap summary row to change');
 await tap('[data-kans="level"][data-v="Luxury"]');
 await tap('.kback');ok(await ev(()=>!!document.querySelector('[data-kans="level"]')),'Back goes one step');
 await tap('[data-kans="level"][data-v="Luxury"]');
 await tap('[data-kgo="trip"]');await p.waitForTimeout(500);
 ok(await ev(()=>!!document.querySelector('[data-pneed="vegan"]')?.checked&&!document.querySelector('[data-pneed="pool"]').checked),'need ticked on the trip page');
 ok(await ev(()=>location.hash==='#honeymoon'&&document.getElementById('tot').textContent===document.querySelector('#side .ruled tr.t td:last-child,.panel .ruled tr.t td:last-child').textContent),'trip page price matches');
 ok(await ev(()=>!document.getElementById('kcont').hidden),'corner button on trip page');
 await tap('[data-kplan]');await p.waitForTimeout(300);ok(await ev(()=>location.hash==='#plan'&&!!document.querySelector('.kres2')),'trip tip opens planner (finished plan kept)');
 await tap('[data-kgo="book"]');await p.waitForTimeout(300);ok(await ev(()=>/Honeymoon Bliss, 10 nights/.test(document.querySelector('.sheet h3').textContent)),'book opens pay step');
 await p.keyboard.press('Escape');
 await tap('[data-kreset]');ok(await ev(()=>/Who's coming/.test(document.querySelector('.kspk h1').textContent)),'start again');
 // family
 await tap('[data-kans="who"][data-v="family"]');await tap('[data-kans="kids"][data-v="2,2"]');await tap('[data-kans="ages"][data-v="5-12"]');
 ok(await ev(()=>/2 adults, 2 children/.test(document.getElementById('ksum').textContent)),'family in summary');
 if(w!==768){await p.screenshot({path:'rpframes/pl-'+w+'a.png'})}
 await tap('[data-kpdone]');await tap('[data-kans="mon"][data-v="7"]');await tap('[data-kans="len"][data-v="10"]');await tap('[data-kfeel="wild"]');
 if(w!==768){await p.screenshot({path:'rpframes/pl-'+w+'b.png'})}
 await tap('[data-kfdone]');await tap('[data-kspdone]');await tap('[data-kdodone]');await tap('[data-kans="level"][data-v="Simple"]');await p.waitForTimeout(200);
 if(w!==768){await p.screenshot({path:'rpframes/pl-'+w+'c.png'})}
 await tap('[data-kreset]');await tap('[data-kans="who"][data-v="friends"]');await tap('[data-kgn="0"]');
 ok(await ev(()=>/Continue with 2 people/.test(document.querySelector('.kf-go').textContent)),'friends: Another size opens a counter at 2');
 await tap('[data-kgn="a:-1"]');ok(await ev(()=>/2 people/.test(document.querySelector('.kf-go').textContent)),'friends: counter stops at 2');
 await tap('.kf-go');ok(await ev(()=>/2 friends/.test(document.getElementById('ksum').textContent)),'2 friends in summary');
 await tap('.ks-r[data-kedit="who"]');await tap('[data-kans="who"][data-v="family"]');await tap('[data-kgn="0"]');await tap('[data-kgn="a:1"]');
 ok(await ev(()=>document.querySelector('.kf-go').getAttribute('data-v')==='3,1'),'family: 3 adults, 1 child');
 await tap('.kf-go');ok(await ev(()=>/3 adults, 1 child/.test(document.getElementById('ksum').textContent)),'3 adults + child in summary');
 ok(await ev(()=>document.documentElement.scrollWidth)===w,'no sideways scroll after counter');
 ok(await ev(()=>document.documentElement.scrollWidth)===w,'no sideways scroll');
 ok(errs.length===0,'no errors '+errs.join('; '));await p.close()}
console.log(fails+' failures');await b.close()})();
