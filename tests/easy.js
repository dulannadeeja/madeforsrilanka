const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=f=>p.evaluate(f);
 await p.goto(U+'#all-trips');await p.waitForTimeout(800);
 const a=await ev(()=>({sw:document.documentElement.scrollWidth,cards:document.querySelectorAll('.tgrid .tc').length,oneBtn:[...document.querySelectorAll('.tgrid .tc')].every(c=>c.querySelectorAll('.tc-b button').length===1),cv:document.querySelectorAll('[data-cvn],[data-qbook]').length,kbig:!!document.querySelector('.kbig'),more:document.querySelectorAll('[data-gmore]').length,filters:document.querySelector('.tmore')?.open}));
 await ev(()=>document.querySelector('[data-gmore]').click());await p.waitForTimeout(200);const a2=await ev(()=>document.querySelectorAll('[data-gmore]').length);
 await ev(()=>document.querySelector('[data-tmon="0"],[data-tmon="1"]')?.click());await p.waitForTimeout(300);const mon=await ev(()=>({filters:document.querySelector('.tmore')?.open,cards:document.querySelectorAll('.tgrid .tc').length}));
 await p.goto(U+'#home');await p.waitForTimeout(800);const h=await ev(()=>({sw:document.documentElement.scrollWidth,kmain:!!document.querySelector('.kmain'),talk:!!document.querySelector('.talk-s'),wa:document.getElementById('wa')?.innerText.replace(/\n/g,' ')}));
 await ev(()=>document.querySelector('.talk-s [data-talk]').click());await p.waitForTimeout(300);const ts=await ev(()=>[...document.querySelectorAll('.sheet .talk-o button')].map(b=>b.textContent.trim()));
 if(w===390||w===1280){await ev(()=>document.querySelector('.scrim')?.click());await p.waitForTimeout(200);await ev(()=>scrollTo(0,0));await p.screenshot({path:`dm/easy-home-${w}.png`});await p.goto(U+'#all-trips');await p.waitForTimeout(700);await p.screenshot({path:`dm/easy-all-${w}.png`})}
 console.log(w,JSON.stringify({a,a2,mon,h,ts}));await p.close()}
console.log('errors',e);await b.close()})();
