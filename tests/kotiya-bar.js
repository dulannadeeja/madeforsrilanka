// The menu bar never covers Kotiya's card in "Plan your kind of trip" (Dulan, 2026-12-07, phone screenshots):
// it slides away as the card reaches it and comes back only once the card has left the screen.
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const U=process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html';const e=[];let fail=0;
for(const dev of ['iPhone 13',null]){const ctx=await b.newContext(dev?devices[dev]:{viewport:{width:1280,height:800}});const p=await ctx.newPage();p.on('pageerror',x=>e.push(x.message));
 await p.goto(U+'#home');await p.waitForTimeout(800);
 await p.evaluate(()=>{document.querySelector('#vibes').scrollIntoView();document.querySelector('#vibes [data-kf="wild"]').click()});await p.waitForTimeout(500);
 const top=await p.evaluate(()=>document.querySelector('#vibes').getBoundingClientRect().top+scrollY-900);const bad=[];
 for(let y=top;y<top+4500;y+=20){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const hd=document.querySelector('header.top'),h=hd.getBoundingClientRect(),g=document.querySelector('#kguide').getBoundingClientRect();
   return {hv:getComputedStyle(hd).visibility!=='hidden'&&h.bottom>0,hb:h.bottom,gt:g.top,gb:g.bottom}});
  if(r.hv&&r.gb>r.hb+2&&r.gt<r.hb-2)bad.push(y-top)}
 // Once the picks come, Kotiya lands above "Kotiya's picks" and scrolls with them as one page (Dulan, 2026-12-07).
 await p.evaluate(()=>{const r=document.getElementById('kdps').getBoundingClientRect();scrollBy(0,r.top-innerHeight*.4+200)});await p.waitForTimeout(300);
 const a=await p.evaluate(()=>({g:document.querySelector('#kguide').getBoundingClientRect().top,gb:document.querySelector('#kguide').getBoundingClientRect().bottom,h:document.querySelector('.kd-h').getBoundingClientRect().top,c:[...document.querySelectorAll('.kd-c')].pop().getBoundingClientRect().bottom}));
 await p.evaluate(()=>scrollBy(0,120));await p.waitForTimeout(300);
 const z=await p.evaluate(()=>document.querySelector('#kguide').getBoundingClientRect().top);
 const lands=a.g<0&&a.gb<=a.h+1&&a.gb>a.c-1&&Math.abs((a.g-z)-120)<2;
 if(!lands)fail=1;console.log(`${lands?'ok  ':'FAIL'} ${dev||'desktop'}: Kotiya lands above her picks and scrolls with them (${JSON.stringify(a)}, then ${z})`);
 const w=dev||'desktop';if(bad.length){fail=1;console.log(`FAIL ${w}: the menu bar covers Kotiya at scroll ${bad.slice(0,5).join(', ')}`)}else console.log(`ok   ${w}: the menu bar never covers Kotiya`);await ctx.close()}
console.log('errors ['+e.join('; ')+']');await b.close();process.exit(fail)})();
