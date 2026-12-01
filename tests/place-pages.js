const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[],bad=[];const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
const PL=["sigiriya","polonnaruwa","anuradhapura","kandy","nuwara","ella","yala","udawalawe","galle","mirissa","trinco","arugam","sigiriya-rock","pidurangala","dambulla","minneriya","tooth","ella-train","nine-arches","adams-peak","galle-fort","whales"];
for(const w of [320,390,768,1280]){const p=await b.newPage({viewport:{width:w,height:860}});p.on('pageerror',x=>e.push(w+' '+x.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});const ev=(f,a)=>p.evaluate(f,a);
 for(const k of PL){await p.goto(U+'#place/'+k);await p.waitForTimeout(250);const r=await ev(()=>({sw:document.documentElement.scrollWidth,h1:document.querySelector('.plp h1')?.textContent,tr:document.querySelectorAll('.pl-t').length,x:document.querySelectorAll('#pl-do ~ .ya-g .xc, .ya-g > *').length,near:document.querySelectorAll('#pl-near + .pl-o a').length,chips:[...document.querySelectorAll('.pl-chips button')].map(b=>b.textContent).join(' | ')}));
  if(w===390)console.log(k,JSON.stringify(r));else if(r.sw>w)console.log('OVERFLOW',w,k,r.sw)}
 await p.goto(U+'#places');await p.waitForTimeout(300);const pi=await ev(()=>[document.querySelectorAll('.pl-o a').length,document.documentElement.scrollWidth]);
 const T={};for(const sl of ['the-classic','full-island','summer-family','surf-chill']){await p.goto(U+'#'+sl);await p.waitForTimeout(600);T[sl]=await ev(()=>({sw:document.documentElement.scrollWidth,tl:document.querySelectorAll('.day.tl').length,pass:document.querySelectorAll('.tl-pass').length,inc:document.querySelectorAll('.tl-inc span').length,more:document.querySelectorAll('.tl-more').length,key:document.querySelectorAll('.tkey li').length,det:getComputedStyle(document.querySelector('.tdet')).display,inc2:getComputedStyle(document.querySelector('.pkgrid .tinc')).display,bar:document.querySelector('.bar.pk')?.innerText.replace(/\n/g,' '),cnt:document.querySelector('.tgal .pg-c')?.textContent,plk:document.querySelectorAll('.days .plk').length}))}
 console.log(w,'places',pi,JSON.stringify(T));
 if(w===390){await p.goto(U+'#full-island');await p.waitForTimeout(600);await p.screenshot({path:'ta/trip-top-390.png'});
  await ev(()=>document.querySelector('.days').scrollIntoView());await p.waitForTimeout(300);await p.screenshot({path:'ta/timeline-390.png'});
  await ev(()=>document.querySelector('details.dy:not([open]) summary').click());await p.waitForTimeout(200);await p.screenshot({path:'ta/timeline-open-390.png'});
  await ev(()=>document.querySelector('#tdet').scrollIntoView());await p.waitForTimeout(300);await p.screenshot({path:'ta/details-390.png'});
  await ev(()=>document.querySelector('[data-det="canc"]').click());await p.waitForTimeout(400);await p.screenshot({path:'ta/sheet-390.png'});
  const sh=await ev(()=>[document.querySelector('[aria-selected=true]')?.textContent,document.querySelectorAll('#detx section').length]);
  await ev(()=>document.querySelector('[data-detx]').click());
  await ev(()=>scrollTo(0,0));await ev(()=>document.querySelector('.tgal [data-lb="1"]').click());await p.waitForTimeout(300);await p.screenshot({path:'ta/lightbox-390.png'});
  await p.keyboard.press('ArrowRight');const lb=await ev(()=>document.querySelector('.lb-c').textContent);await p.keyboard.press('Escape');const lbh=await ev(()=>document.getElementById('lbx').hidden);
  // gallery scroll counter
  await ev(()=>{const g=document.querySelector('.tgal');g.scrollLeft=g.firstElementChild.offsetWidth*2+12});await p.waitForTimeout(300);const cnt=await ev(()=>document.querySelector('.tgal .pg-c').textContent);
  // jump tab good-to-know on phone
  await ev(()=>document.querySelector('[data-jump="tgood"]').click());await p.waitForTimeout(1800);const jg=await ev(()=>Math.round(document.getElementById('tdet').getBoundingClientRect().top));
  console.log('sheet',sh,'lb',lb,lbh,'cnt',cnt,'jump',jg);
  for(const k of ['nine-arches','ella']){await p.goto(U+'#place/'+k);await p.waitForTimeout(400);await p.screenshot({path:`ta/place-${k}-390.png`,fullPage:true})}
  await p.goto(U+'#things-to-do');await p.waitForTimeout(500);await ev(()=>document.querySelector('a[href="#places"]').scrollIntoView());await p.screenshot({path:'ta/todo-390.png'})}
 if(w===1280){await p.goto(U+'#place/nine-arches');await p.waitForTimeout(400);await p.screenshot({path:'ta/place-1280.png',fullPage:true});await p.goto(U+'#the-classic');await p.waitForTimeout(800);await ev(()=>document.querySelector('.days').scrollIntoView());await p.screenshot({path:'ta/timeline-1280.png'})}
 await p.close()}
console.log('errors',e,'missing',[...new Set(bad)]);await b.close()})();
