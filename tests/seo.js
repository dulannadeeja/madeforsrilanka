const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=f=>p.evaluate(f);
 const vis=async()=>ev(()=>(document.body.innerText.match(/.{0,40}maldiv.{0,40}/ig)||[]));
 await p.goto(U+'#home');await p.waitForTimeout(700);
 const home=await ev(()=>({title:document.title,desc:document.querySelector('meta[name=description]').content.slice(0,40),fav:[...document.querySelectorAll('.tfav h3')].map(x=>x.textContent),sub:document.querySelector('.tc .tsub')?.textContent,sw:document.documentElement.scrollWidth}));
 const m1=await vis();
 await p.goto(U+'#all-trips');await p.waitForTimeout(700);const m2=await vis();const cnt=await ev(()=>document.querySelectorAll('[data-trip="island-to-island"]').length);
 await p.goto(U+'#island-to-island');await p.waitForTimeout(700);const red=await ev(()=>location.hash);
 await p.goto(U+'#full-island');await p.waitForTimeout(700);
 const tp=await ev(()=>({title:document.title,tsub:document.querySelector('.tsub-l').textContent,lead:document.querySelector('.pkhead .lead').textContent.slice(0,60),day:[...document.querySelectorAll('.tpr-d')].map(x=>x.textContent),sw:document.documentElement.scrollWidth}));const m3=await vis();
 await p.goto(U+'#the-classic');await p.waitForTimeout(700);const t2=await ev(()=>document.title);
 console.log(w,JSON.stringify({home,m1,m2,cnt,red,tp,m3,t2}));await p.close()}
console.log('errors',e);await b.close()})();
