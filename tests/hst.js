const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
const p=await b.newPage({viewport:{width:390,height:860}});p.on('pageerror',x=>e.push(x.message));const ev=f=>p.evaluate(f);
const tot=()=>ev(()=>document.getElementById('tot').textContent);
for(const sl of ['full-island','the-classic','summer-family']){await p.goto(U+'#'+sl);await p.waitForTimeout(600);
 const st=await ev(()=>[...document.querySelectorAll('.hs2 .hs-p')].map(x=>x.textContent));const n=await ev(()=>document.querySelector('.stats b').textContent);
 const sum=st.reduce((a,x)=>a+(+(x.match(/· (\d+) night/)||[0,0])[1]),0);console.log(sl,'nights',n,'sum of stops',sum,st.join(' / '))}
await p.goto(U+'#full-island');await p.waitForTimeout(600);const t0=await tot();
await ev(()=>document.querySelector('[data-hst="mirissa|Luxury"]').click());await p.waitForTimeout(300);const t1=await tot();
const line=await ev(()=>[...document.querySelectorAll('#side .ruled tr')].map(x=>x.innerText.replace(/\s+/g,' ')).find(x=>/Hotels/.test(x)));
const lines=await ev(()=>{const r=[...document.querySelectorAll('#side .ruled tr')].map(t=>+String(t.querySelectorAll('td')[1]?.textContent).replace(/\D/g,''));return [r.slice(0,-1).reduce((a,b)=>a+b,0),r[r.length-1]]});
await ev(()=>document.querySelector('[data-sendplan="t"]').click());await p.waitForTimeout(200);const sp=await ev(()=>document.querySelector('.sheet .psum').innerText.replace(/\n/g,' | '));await ev(()=>document.querySelector('.scrim').click());
// fly on + beach: stop nights still add up
await ev(()=>document.querySelector('#flyon').click());await p.waitForTimeout(300);const fly=await ev(()=>[...document.querySelectorAll('.hs2 .hs-p')].map(x=>x.textContent).slice(-2).join(' / '));
await ev(()=>document.querySelector('.hs2').scrollIntoView());await p.screenshot({path:'hst-390.png'});
console.log(JSON.stringify({t0,t1,line,lines,sp,fly}),'errors',e);await b.close()})();
