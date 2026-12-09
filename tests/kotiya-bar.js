// (Checked at 390, 820, 900, 1180 and 1280 px wide; 2 columns from 900 px, touch or mouse.)
// The menu bar never covers Kotiya's card in "Plan your kind of trip" (Dulan, 2026-12-07, phone screenshots):
// it slides away as the card reaches it and comes back only once the card has left the screen.
const {chromium,devices}=require('playwright');/* By width, not device (Dulan, 2026-12-09): one column under 900 px, the 2-column layout from 900 px, touch or mouse */
const CFGS=[['iPhone 13',{one:1,c:devices['iPhone 13']}],['tablet 820 touch',{one:1,c:{viewport:{width:820,height:1180},hasTouch:true,isMobile:true}}],['laptop 1280 mouse',{c:{viewport:{width:1280,height:800}}}],['iPad 1180 touch',{c:{viewport:{width:1180,height:820},hasTouch:true,isMobile:true}}],['900 mouse',{c:{viewport:{width:900,height:700}}}]];
(async()=>{const b=await chromium.launch();const U=process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html';const e=[];let fail=0;
for(const [name,cf] of CFGS){const dev=cf.one?name:null;const ctx=await b.newContext(cf.c);const p=await ctx.newPage();p.on('pageerror',x=>e.push(x.message));
 await p.goto(U+'#home');await p.waitForTimeout(800);
 await p.evaluate(()=>{document.querySelector('#vibes').scrollIntoView();document.querySelector('#vibes [data-kf="wild"]').click()});await p.waitForTimeout(500);
 if(!dev){ // laptop: the stage sticks 32 px under the header, the header never hides, no #kguide
  const bad=[];let stuck=0;const t0=await p.evaluate(()=>document.querySelector('.kd-top').getBoundingClientRect().top+scrollY);
  for(let y=t0-300;y<t0+900;y+=60){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(250);
   const r=await p.evaluate(()=>{const hd=document.querySelector('header.top'),h=hd.getBoundingClientRect(),s=document.querySelector('.kd-stage').getBoundingClientRect(),q=document.querySelector('.kd-l').getBoundingClientRect();return {sh:s.height,hv:getComputedStyle(hd).visibility!=='hidden'&&h.bottom>0,hb:h.bottom,st:s.top,qt:q.top,qb:q.bottom,g:!!document.getElementById('kguide'),k:document.body.classList.contains('kguide')}});
   if(!r.hv||r.g||r.k)bad.push('header/guide at '+y);if(r.qt<r.hb&&r.qb>r.hb+32+r.sh+20){stuck++;if(Math.abs(r.st-(r.hb+32))>2)bad.push('stage not at header+32 at '+y+': '+JSON.stringify(r))}}
  const ok=!bad.length&&stuck>3;if(!ok)fail=1;console.log(`${ok?'ok  ':'FAIL'} ${name} 2 columns: header stays, no sticky card, Kotiya's column sticks under it (${stuck} steps) ${bad.slice(0,3).join('; ')}`);await ctx.close();continue}
 {const hid=[];const v0=await p.evaluate(()=>{const v=document.querySelector('#vibes');return [v.getBoundingClientRect().top+scrollY,v.getBoundingClientRect().height]});
  for(let y=v0[0]-600;y<v0[0]+v0[1]+400;y+=40){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(280);
   const r=await p.evaluate(()=>{const hd=document.querySelector('header.top'),H=hd.offsetHeight,v=document.querySelector('#vibes').getBoundingClientRect();return {hidden:getComputedStyle(hd).visibility==='hidden',inside:v.top<=H-2&&v.bottom>H+2,outside:v.top>H+2||v.bottom<H-2}});
   if(r.inside&&!r.hidden)hid.push('shown inside at '+(y-v0[0]));if(r.outside&&r.hidden)hid.push('hidden outside at '+(y-v0[0]))}
  const ok=!hid.length;if(!ok)fail=1;console.log(`${ok?'ok  ':'FAIL'} ${dev}: the menu bar is hidden for the whole section and shown before and after ${hid.slice(0,3).join('; ')}`)}
 const top=await p.evaluate(()=>document.querySelector('#vibes').getBoundingClientRect().top+scrollY-900);const bad=[];
 for(let y=top;y<top+4500;y+=20){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const hd=document.querySelector('header.top'),h=hd.getBoundingClientRect(),g=document.querySelector('#kguide').getBoundingClientRect();
   return {hv:getComputedStyle(hd).visibility!=='hidden'&&h.bottom>0,hb:h.bottom,gt:g.top,gb:g.bottom}});
  if(r.hv&&r.gb>r.hb+2&&r.gt<r.hb-2)bad.push(y-top)}
 // Once the picks come, Kotiya lands above "Kotiya's picks" and scrolls with them as one page (Dulan, 2026-12-07).
 await p.evaluate(()=>{const r=document.getElementById('kdps').getBoundingClientRect();scrollBy(0,r.top-(innerHeight>1000?240:innerHeight*.4)+200)});await p.waitForTimeout(300);
 const a=await p.evaluate(()=>({g:document.querySelector('#kguide').getBoundingClientRect().top,gb:document.querySelector('#kguide').getBoundingClientRect().bottom,h:document.querySelector('.kd-h').getBoundingClientRect().top,c:[...document.querySelectorAll('.kd-c')].pop().getBoundingClientRect().bottom}));
 await p.evaluate(()=>scrollBy(0,120));await p.waitForTimeout(300);
 const z=await p.evaluate(()=>document.querySelector('#kguide').getBoundingClientRect().top);
 const lands=a.g<0&&a.gb<=a.h+1&&a.gb>a.c-1&&Math.abs((a.g-z)-120)<2;
 if(!lands)fail=1;console.log(`${lands?'ok  ':'FAIL'} ${name}: Kotiya lands above her picks and scrolls with them (${JSON.stringify(a)}, then ${z})`);
 const w=name;if(bad.length){fail=1;console.log(`FAIL ${w}: the menu bar covers Kotiya at scroll ${bad.slice(0,5).join(', ')}`)}else console.log(`ok   ${w}: the menu bar never covers Kotiya`);await ctx.close()}
console.log('errors ['+e.join('; ')+']');await b.close();process.exit(fail)})();
