const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const p=await b.newPage({viewport:{width:390,height:860}});p.on('pageerror',x=>e.push(x.message));const ev=f=>p.evaluate(f);
await p.goto((process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'#car-hire');await p.waitForTimeout(1000);
await p.selectOption('[data-hp="0"]','arugam');await p.waitForTimeout(300);
const w1=await ev(()=>[...document.querySelectorAll('.hr-d.warn .tl-s')].map(x=>x.textContent));
await ev(()=>document.querySelector('.hr-d.warn').scrollIntoView({block:'center'}));await p.screenshot({path:'dm/hire-warn-390.png'});
await ev(()=>document.querySelector('[data-hsplit]').click());await p.waitForTimeout(300);
const w2=await ev(()=>({warn:document.querySelectorAll('.hr-d.warn').length,days:[...document.querySelectorAll('.hr-d .tl-s')].slice(0,3).map(x=>x.textContent)}));
const tot=await ev(()=>{const r=[...document.querySelectorAll('.hr-p .ruled tr')].map(t=>+t.querySelectorAll('td')[1].textContent.replace(/\D/g,''));const t=r.pop();return [r.reduce((a,b)=>a+b,0),t,document.querySelector('.hr-p .ruled td small').textContent]});
console.log(JSON.stringify({w1,w2,tot}),e);await b.close()})();
