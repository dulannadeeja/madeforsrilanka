// Once Kotiya's picks are on screen she explains the card in view (Dulan, 2026-12-07): the middle card on phones (it changes as you swipe),
// on computers the Best fit, then the card under the mouse. Scrolling back up brings back her line for the last pick.
const {chromium,devices}=require('playwright');/* By width, not device (Dulan, 2026-12-09): one column under 900 px, the 2-column layout from 900 px, touch or mouse */
const CFGS=[['iPhone 13',{one:1,c:devices['iPhone 13']}],['tablet 820 touch',{one:1,c:{viewport:{width:820,height:1180},hasTouch:true,isMobile:true}}],['laptop 1280 mouse',{c:{viewport:{width:1280,height:800}}}],['iPad 1180 touch',{c:{viewport:{width:1180,height:820},hasTouch:true,isMobile:true}}],['900 mouse',{c:{viewport:{width:900,height:700}}}]];
(async()=>{const b=await chromium.launch();const U=process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html';const e=[];let fail=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail=1};
for(const [name,cf] of CFGS){const dev=cf.one?name:null;const ctx=await b.newContext(cf.c);const p=await ctx.newPage();p.on('pageerror',x=>e.push(x.message));const ev=f=>p.evaluate(f);const w=name;
 await p.goto(U+'#home');await p.waitForTimeout(800);
 await ev(()=>{document.querySelector('#vibes').scrollIntoView();document.querySelector('#vibes [data-kf="wild"]').click()});await p.waitForTimeout(400);
 if(!dev){ // laptop (Dulan, 2026-12-09): her column has ended above the picks, so she does not explain the cards; one Kotiya only
  const q0=await ev(()=>document.querySelector('.kd-say').textContent);await ev(()=>{const r=document.getElementById('kdps').getBoundingClientRect();scrollBy(0,r.top-innerHeight*.4)});await p.hover('#kdps .kd-p:nth-child(2)');await p.waitForTimeout(400);
  ok(await ev(()=>document.querySelector('.kd-say').textContent)===q0,`${w}: laptop, pointing at a card does not change her line`);
  ok(await ev(()=>[...document.querySelectorAll('#vibes .kanim')].filter(s=>s.getBoundingClientRect().width>0).length)===1,`${w}: laptop, exactly one Kotiya visible`);
  await ctx.close();continue}
 const before=await ev(()=>document.querySelector('.kg-q').textContent);
 await ev(()=>{const r=document.getElementById('kdps').getBoundingClientRect();scrollBy(0,r.top-innerHeight*.4)});await p.waitForTimeout(400);
 const s=await ev(()=>{const c=document.querySelector('#kdps .kd-p');return {lab:document.querySelector('.kg-s').textContent,say:document.querySelector('.kg-q').textContent,name:c.dataset.name,role:c.dataset.role}});
 ok(s.lab==='Trip 1 of 3 · Best fit'&&s.role==='best',`${w}: label "${s.lab}"`);ok(s.say!==before&&s.say.includes(s.name)&&!/nights that fit what you picked/.test(s.say),`${w}: Kotiya says the hand-written Best fit line`);
 if(dev){await ev(()=>document.querySelector('[data-kdot="1"]').click());await p.waitForTimeout(900);}
 else{await p.hover('#kdps .kd-p:nth-child(2)');await p.waitForTimeout(300);}
 const t=await ev(()=>{const c=document.querySelector('#kdps .kd-p:nth-child(2)');return {lab:document.querySelector('.kg-s').textContent,say:document.querySelector('.kg-q').textContent,name:c.dataset.name}});
 ok(/^Trip 2 of 3 · /.test(t.lab)&&t.say.includes(t.name)&&!/nights that fit what you picked/.test(t.say),`${w}: ${dev?'swipe':'pointing'} to card 2 changes her line ("${t.lab}")`);
 await ev(()=>scrollTo(0,document.querySelector('#vibes').getBoundingClientRect().top+scrollY));await p.waitForTimeout(400);
 ok(await ev(()=>document.querySelector('.kg-q').textContent)===before,`${w}: back at the questions, her pick line is back`);
 await ctx.close()}
console.log('errors ['+e.join('; ')+']');await b.close();process.exit(fail)})();
