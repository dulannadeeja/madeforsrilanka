const {chromium}=require('playwright');const B=(process.env.MFSL_BASE||'http://localhost:8811/website/');
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const f of ['fresh-short'])for(const w of [390,1280]){console.log(`\n=== ${f} @${w}`);
 const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',x=>errs.push(x.message));
 const ev=fn=>p.evaluate(fn);const click=sel=>p.evaluate(s=>document.querySelector(s).click(),sel);const wait=ms=>p.waitForTimeout(ms);
 await p.goto(B+f+'.html#deep-dive');await wait(500);
 ok(await ev(()=>!/Prius|KDH/.test(document.body.innerText)),'11 no car model names');
 // honeymoon quiz
 await p.goto(B+f+'.html#home');await wait(200);await p.goto(B+f+'.html#plan');await wait(300);
 await p.evaluate(()=>{});
 // classic beach label same in both places; pay label
 await p.goto(B+f+'.html#the-classic');await wait(700);
 const bl=await ev(()=>[document.querySelectorAll('[data-swap]').length,document.querySelectorAll('#beach').length]);
 ok(bl[0]===0&&bl[1]===1,`7 beach nights offered once (button ${bl[0]}, checkbox ${bl[1]})`);
 await click('[data-ppl="1"]');await click('[data-ppl="1"]');await wait(100);
 ok(await ev(()=>document.querySelector('[data-set="style"][aria-pressed="true"]').textContent)==='Family','5 Couple turns to Family at 4 people');
 await click('[data-pay="pkg"]');await wait(200);
 ok(await ev(()=>document.querySelector('.stepx').textContent)==='Last step · Pay','8 pay step says "Last step"');
 await p.keyboard.press('Escape');
 // toast at top
 await p.goto(B+f+'.html#home');await wait(300);
 await p.evaluate(()=>[...document.querySelectorAll('.fcols .flink')].find(x=>x.textContent==='Terms').click());await wait(150);
 ok(await ev(()=>{const t=document.querySelector('.toast').getBoundingClientRect();return t.top<200}),'10 messages show near the top');
 // day trips

 ok(await ev(()=>document.documentElement.scrollWidth)===w,'no sideways scroll');
 ok(errs.length===0,'no page errors '+errs.join('; '));await p.close()}
console.log(`\n${fails} failures`);await b.close()})();
