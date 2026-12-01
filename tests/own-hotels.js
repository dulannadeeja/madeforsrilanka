const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(U+'#full-island');await p.waitForTimeout(700);
 const t0=await ev(()=>document.getElementById('tot').textContent);
 await ev(()=>document.querySelector('#hstay [data-own="1"]').click());await p.waitForTimeout(250);
 const r=await ev(()=>{const rows=[...document.querySelectorAll('#side .ruled tr')].map(t=>[t.querySelector('td')?.innerText.split('\n')[0],+String(t.querySelectorAll('td')[1]?.textContent).replace(/\D/g,'')]);return {sw:document.documentElement.scrollWidth,tot:document.getElementById('tot').textContent,tn:document.getElementById('tn').textContent,rows,cards:document.querySelectorAll('#hstay .hs2').length,list:document.querySelectorAll('.own-l li').length,night:document.querySelector('[data-night]')?.textContent,inc:[...document.querySelectorAll('.pkgrid .tinc li')].map(l=>l.textContent).filter(x=>/otel/.test(x)),lvHidden:!!document.querySelector('#side .fld[hidden]')}});
 // sum check
 const lines=r.rows.filter(x=>x[0]&&!/Total|Shop/.test(x[0]));const sum=lines.reduce((a,x)=>a+x[1],0);
 // card line
 await p.goto(U+'#all-trips');await p.waitForTimeout(500);const card=await ev(()=>document.querySelector('.own-c')?.textContent);
 // back on, switch back
 await p.goto(U+'#full-island');await p.waitForTimeout(600);const keep=await ev(()=>document.querySelector('#hstay [data-own="1"]').getAttribute('aria-pressed'));
 await ev(()=>document.querySelector('#hstay [data-own="0"]').click());await p.waitForTimeout(200);const back=await ev(()=>[document.getElementById('tot').textContent,document.querySelectorAll('#hstay .hs2').length]);
 await ev(()=>document.querySelector('#hstay [data-own="1"]').click());await p.waitForTimeout(200);
 if(w===390){await ev(()=>document.querySelector('#hstay').scrollIntoView());await p.screenshot({path:'dm/own-390.png'})}
 // send plan
 await ev(()=>document.querySelector('[data-sendplan="t"]').click());await p.waitForTimeout(300);const sp=await ev(()=>document.querySelector('.sheet .psum')?.innerText.replace(/\n/g,' | '));await ev(()=>document.querySelector('.scrim').click());
 // pay
 await ev(()=>document.querySelector('.scrim')&&document.querySelector('.scrim').click());await p.waitForTimeout(300);await ev(()=>document.querySelector('[data-pay="pkg"]').click());await p.waitForTimeout(500);const pay=await ev(()=>document.querySelector('.sheet .psum')?.innerText.replace(/\n/g,' | '));
 await p.waitForSelector('#pd');await p.fill('#pd','2027-02-10');await p.fill('#pn','Test Guest');await p.fill('#pw','+44 7000 000000');await ev(()=>document.querySelector('[data-pay2]').click());await p.waitForTimeout(500);
 await p.goto(U+'#my-trip');await p.waitForTimeout(800);
 const mb=await ev(()=>({rows:document.querySelectorAll('.oh-r').length,first:document.querySelector('.oh-r b')?.textContent,dl:document.querySelector('.own-f p b')?.textContent}));
 await ev(()=>{const s=document.querySelector('[data-oht="0"]');s.value='dambulla';s.dispatchEvent(new Event('change',{bubbles:true}));const t=document.querySelector('[data-oht="6"]');if(t){t.value='tangalle';t.dispatchEvent(new Event('change',{bubbles:true}))}});
 const st=await ev(()=>[...document.querySelectorAll('.oh-s')].map(x=>x.textContent).filter(Boolean));
 if(w===390){await ev(()=>document.querySelector('.own-f').scrollIntoView());await p.screenshot({path:'dm/myb-own-390.png'})}
 console.log(w,JSON.stringify({t0,r,sum,card,keep,back,sp,pay,mb,st}));await p.close()}
console.log('errors',e);await b.close()})();
