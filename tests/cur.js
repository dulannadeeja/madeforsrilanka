const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto((process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'#full-island');await p.waitForTimeout(600);
const btn=await p.$eval('.cur',x=>x.textContent);await p.click('.cur');await p.waitForTimeout(200);await p.click('[data-cur="GBP"]');await p.waitForTimeout(500);
const r=await p.evaluate(()=>({btn:document.querySelector('.cur').textContent,tot:document.getElementById('tot').textContent,lvl:[...document.querySelectorAll('#side .opt')].map(x=>x.textContent).slice(5,8),guide:!!document.querySelector('.tguide')}));
await p.evaluate(()=>document.querySelector('[data-pay="pkg"]').click());await p.waitForTimeout(300);const pay=await p.evaluate(()=>document.querySelector('.sheet .psum').innerText.replace(/\n/g,' | '));
await p.evaluate(()=>document.querySelector('.scrim').click());await p.waitForTimeout(200);await p.click('.cur');await p.click('[data-cur="USD"]');await p.waitForTimeout(300);
await p.goto((process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'#all-trips');await p.waitForTimeout(400);await p.click('[data-tmon="11"]');await p.waitForTimeout(200);const fit=await p.$eval('#talli .tfit',x=>x.innerText.replace(/\n/g,' / '));const heads=await p.$$eval('#talli .tth button',a=>a.map(x=>x.textContent));
await p.click('[data-tmon="x"]');await p.waitForTimeout(200);const gh=await p.$$eval('.tgh',a=>a.map(x=>x.textContent));
console.log(btn,JSON.stringify({r,pay,fit,heads,gh}),'errors',e);await b.close()})();
