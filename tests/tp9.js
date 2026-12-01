const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=f=>p.evaluate(f);
 for(const sl of ['the-classic','full-island','summer-family','surf-chill','ayurveda-retreat','island-to-island','slow-gentle','christmas']){await p.goto(U+'#'+sl);await p.waitForTimeout(500);
  const r=await ev(()=>({sw:document.documentElement.scrollWidth,gal:document.querySelectorAll('.tgal img').length,hl:document.querySelectorAll('.thl li').length,tabs:document.querySelectorAll('.ttabs button').length,tips:document.querySelectorAll('.dtip').length,dm:[...document.querySelectorAll('.dtip b')].filter(x=>x.textContent=="Don't miss").length,fit:document.querySelector('.tfx')?.innerText.replace(/\n/g,' '),pr:[...document.querySelectorAll('.tpr b')].map(x=>x.textContent).join('/'),q:document.querySelectorAll('.tq').length,sim:[...document.querySelectorAll('.tsim h3')].map(x=>x.textContent).join(', '),pdf:!!document.querySelector('[data-print]')}));
  if(w===390||w===1280)console.log(w,sl,JSON.stringify(r));else if(r.sw>w)console.log('OVERFLOW',w,sl,r.sw)}
 await p.goto(U+'#the-classic');await p.waitForTimeout(500);
 // price table click
 await ev(()=>document.querySelector('.tpr button:nth-child(3)').click());await p.waitForTimeout(200);
 const lv=await ev(()=>[document.querySelector('.tpr [aria-pressed=true] .tpr-l').textContent,document.getElementById('tot').textContent,document.querySelector('.tpr [aria-pressed=true] small').textContent]);
 // jump tab
 await ev(()=>document.querySelector('[data-jump="tgood"]').click());await p.waitForTimeout(900);
 const j=await ev(()=>{const r=document.getElementById('tgood').getBoundingClientRect().top,tb=document.querySelector('.ttabs').getBoundingClientRect();return [Math.round(r),Math.round(tb.top),Math.round(tb.bottom)]});
 if(w===390||w===1280){console.log(w,'level',lv,'jump',j);
  await p.goto(U+'#full-island');await p.waitForTimeout(600);await p.screenshot({path:`tp9/top-${w}.png`});
  await ev(()=>document.querySelector('[data-jump="days"]').click());await p.waitForTimeout(2200);await p.screenshot({path:`tp9/days-${w}.png`});
  await ev(()=>document.querySelector('[data-jump="hstay"]').click());await p.waitForTimeout(2200);await p.screenshot({path:`tp9/price-${w}.png`});
  await ev(()=>document.querySelector('[data-jump="tgood"]').click());await p.waitForTimeout(2200);await p.screenshot({path:`tp9/good-${w}.png`});
  await ev(()=>document.querySelector('.tsim').scrollIntoView());await p.waitForTimeout(300);await p.screenshot({path:`tp9/sim-${w}.png`});
  await p.emulateMedia({media:'print'});await p.pdf({path:`tp9/print-${w}.pdf`}).catch(()=>{});await p.emulateMedia({media:'screen'})}
 await p.close()}
console.log('errors',e);await b.close()})();
