const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(U+'#car-hire');await p.waitForTimeout(1200);
 const price=()=>ev(()=>{const r=[...document.querySelectorAll('.hr-p .ruled tr')].map(t=>[t.querySelector('td').innerText.split('\n')[0],+t.querySelectorAll('td')[1].textContent.replace(/\D/g,'')]);const tot=r.pop();return {lines:r,sum:r.reduce((a,x)=>a+x[1],0),tot:tot[1],days:document.querySelectorAll('.hr-d').length,warn:document.querySelectorAll('.hr-d.warn').length,map:!!document.querySelector('#hrm canvas'),sw:document.documentElement.scrollWidth}});
 const a=await price();
 // make a long day: set day 4 (ella) -> change to trinco? set last sleep galle then end airport; change day 3 sleep to arugam to create long leg
 await p.selectOption('[data-hp="3"]','arugam');await p.waitForTimeout(400);const b1=await price();
 await ev(()=>document.querySelector('[data-hsplit]')?.click());await p.waitForTimeout(400);const b2=await price();
 // add activity
 await ev(()=>document.querySelector('[data-hx]')?.click());await p.waitForTimeout(300);const c=await price();
 // people 7 -> van/large
 for(let i=0;i<5;i++){await ev(()=>document.querySelector('[data-hpp="1"]').click());await p.waitForTimeout(80)}const veh=await ev(()=>document.querySelector('.hr-v b').textContent);
 // remove a day, add a day
 await ev(()=>document.querySelector('[data-hdel="0"]').click());await p.waitForTimeout(200);await ev(()=>document.querySelector('[data-hday]').click());await p.waitForTimeout(300);const d2=await price();
 if(w===390||w===1280){await p.screenshot({path:`dm/hire-top-${w}.png`});await ev(()=>document.querySelector('.hr-d.warn,.hr-d')?.scrollIntoView({block:'center'}));await p.screenshot({path:`dm/hire-days-${w}.png`})}
 // full map
 await ev(()=>document.querySelector('[data-fmap="hire"]').click());await p.waitForTimeout(2000);const fm=await ev(()=>[document.querySelectorAll('#fmx [data-fmt]').length,!!document.querySelector('#fm-el canvas'),document.querySelector('#fmx .fm-h b').textContent]);if(w===390)await p.screenshot({path:'dm/hire-fmap-390.png'});await p.keyboard.press('Escape');
 // 1-day hire
 await p.goto(U+'#crew');await p.waitForTimeout(400);const crew=await ev(()=>({g:document.querySelectorAll('.gd').length,c:document.querySelectorAll('.car').length,sw:document.documentElement.scrollWidth}));
 await ev(()=>document.querySelector('[data-gwish]').click());await p.waitForTimeout(200);if(w===390)await p.screenshot({path:'dm/crew-390.png',fullPage:true});
 // book
 await p.goto(U+'#car-hire');await p.waitForTimeout(800);await ev(()=>document.querySelector('.hr-p [data-hbook]').click());await p.waitForTimeout(400);const sh=await ev(()=>document.querySelector('.sheet .psum')?.innerText.replace(/\n/g,' | '));
 await p.fill('#hd','2027-02-10');await p.fill('#hn','Test');await p.fill('#hw','+44 7000 000000');await ev(()=>document.querySelector('[data-hpay]').click());await p.waitForTimeout(800);
 const mb=await ev(()=>({h:location.hash,rows:document.querySelectorAll('.oh-r').length,wish:[...document.querySelectorAll('.myb p.mute')].map(x=>x.textContent).find(x=>/wish/.test(x))}));
 // home section + nav + menu
 await p.goto(U+'#home');await p.waitForTimeout(800);const home=await ev(()=>({fleet:!!document.querySelector('.hfleet'),nav:[...document.querySelectorAll('a')].filter(a=>a.textContent==='Our crew').map(a=>a.getAttribute('href')).join(',')}));
 if(w===390){await ev(()=>document.querySelector('.hfleet').scrollIntoView());await p.screenshot({path:'dm/home-fleet-390.png'})}
 console.log(w,JSON.stringify({a,b1,b2,c,veh,d2,fm,crew,sh,mb,home}));await p.close()}
console.log('errors',e);await b.close()})();
