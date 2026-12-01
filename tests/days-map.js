const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));const ev=(f,a)=>p.evaluate(f,a);
 for(const sl of ['the-classic','full-island','summer-family','surf-chill','ayurveda-retreat','slow-gentle','christmas','grand-island']){await p.goto(U+'#'+sl);await p.waitForTimeout(500);
  const r=await ev(()=>({sw:document.documentElement.scrollWidth,rows:document.querySelectorAll('details.dy').length,open:document.querySelectorAll('details.dy[open]').length,hid:document.querySelectorAll('details.dy.dy-x').length,more:document.querySelector('.dy-more')?.textContent,stops:document.querySelectorAll('details.dy[open] .dy-s>li').length,first:document.querySelector('details.dy summary b')?.textContent,sd:document.querySelectorAll('[data-sd]').length,fm:!!document.querySelector('[data-fmap]')}));
  if(w===390)console.log(sl,JSON.stringify(r));else if(r.sw>w)console.log('OVERFLOW',w,sl,r.sw)}
 if(w===390||w===1280){await p.goto(U+'#full-island');await p.waitForTimeout(800);
  await ev(()=>document.querySelector('.mprev').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:`dm/prev-${w}.png`});
  await ev(()=>document.querySelector('details.dy').scrollIntoView());await p.waitForTimeout(300);await p.screenshot({path:`dm/day1-${w}.png`});
  await ev(()=>document.querySelector('.dy-more').scrollIntoView({block:'center'}));await p.screenshot({path:`dm/more-${w}.png`});
  await ev(()=>document.querySelector('.dy-more').click());const after=await ev(()=>[document.querySelectorAll('.dy-x').length,!!document.querySelector('.dy-more')]);
  // open a closed day
  await ev(()=>document.querySelectorAll('details.dy')[3].querySelector('summary').click());const o4=await ev(()=>document.querySelectorAll('details.dy')[3].open);
  // stop sheet
  await ev(()=>document.querySelector('details.dy [data-sd^="x:"]').click());await p.waitForTimeout(300);await p.screenshot({path:`dm/sheet-${w}.png`});
  const sh=await ev(()=>[document.querySelector('#sdx h2')?.textContent,document.querySelector('#sdx .sd-l a')?.getAttribute('href'),!document.getElementById('sdx').hidden]);
  await p.keyboard.press('Escape');const shc=await ev(()=>document.getElementById('sdx').hidden);
  // add-on via sheet
  // full map
  await ev(()=>document.querySelector('[data-fmap]').click());await p.waitForTimeout(2500);await p.screenshot({path:`dm/fmap-${w}.png`});
  const fm=await ev(()=>[document.querySelectorAll('#fmx [data-fmt]').length,document.querySelectorAll('#fmx .fm-k').length,!!document.querySelector('#fm-el canvas'),document.querySelector('#fmx [aria-selected=true]')?.textContent]);
  await ev(()=>document.querySelectorAll('#fmx [data-fmt]')[4].click());await p.waitForTimeout(1500);await p.screenshot({path:`dm/fmap-d5-${w}.png`});
  const fm2=await ev(()=>[document.querySelector('#fmx [aria-selected=true]')?.textContent,document.querySelector('#fmx .fm-k.on small')?.textContent]);
  await ev(()=>document.querySelector('#fmx .fm-k.on [data-sd]').click());await p.waitForTimeout(300);const sh2=await ev(()=>!document.getElementById('sdx').hidden);await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');const fmc=await ev(()=>!!document.querySelector('#fmx')&&document.getElementById('fmx').hidden);
  // classic: map click focus + jump days
  await p.goto(U+'#the-classic');await p.waitForTimeout(1200);await ev(()=>document.querySelector('[data-fmap]').click());await p.waitForTimeout(2000);await p.screenshot({path:`dm/fmap-classic-${w}.png`});await p.keyboard.press('Escape');
  // print
  await p.emulateMedia({media:'print'});const pr=await ev(()=>[...document.querySelectorAll('details.dy')].filter(d=>getComputedStyle(d).display==='none').length);await p.emulateMedia({media:'screen'});
  console.log(w,JSON.stringify({after,o4,sh,shc,fm,fm2,sh2,fmc,pr}))}
 await p.close()}
console.log('errors',e);await b.close()})();
