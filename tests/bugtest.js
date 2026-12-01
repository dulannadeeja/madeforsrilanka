const {chromium}=require('playwright');
const B=(process.env.MFSL_BASE||'http://localhost:8811/website/');
(async()=>{const b=await chromium.launch();let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const f of ['fresh-short'])for(const w of [390,1280]){
 console.log(`\n=== ${f} @${w}`);
 const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',x=>errs.push(x.message));
 const toast=async()=>{await p.waitForTimeout(150);return p.evaluate(()=>[...document.querySelectorAll('.toast')].map(t=>t.textContent).pop()||'')};
 const sw=()=>p.evaluate(()=>document.documentElement.scrollWidth);
 await p.goto(B+f+'.html#home');await p.waitForTimeout(500);
 // 7 viewport
 ok(await p.evaluate(()=>!!document.querySelector('meta[name=viewport]')),'7 viewport tag');
 // 1 trip cards
 await p.goto(B+f+'.html#home');await p.waitForTimeout(300);
 const HC=await p.evaluate(()=>[...document.querySelectorAll('#thome .tc')].map(c=>[+c.id.slice(5),c.dataset.trip,c.querySelector('h3').textContent,parseInt(c.querySelector('.badge').textContent)]));
 for(const [i,slug,name,n] of HC){
  await p.goto(B+f+'.html#home');await p.waitForTimeout(300);
  const cardPrice=await p.evaluate(i=>{const t=document.querySelector('#trip-'+i);return (t.querySelector('.price small').textContent.match(/USD [\d,]+/)||[''])[0]},i);
  await p.evaluate(i=>{document.querySelector('#trip-'+i+' .tc-b [data-go]').click()},i);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>[document.querySelector('.pkhead h1').textContent,document.querySelector('.stats b').textContent,document.getElementById('tot').textContent,location.hash]);
  ok(r[0]===name&&+r[1]===n&&r[3]==='#'+slug,`1 arrow opens ${name} (${r.join(' | ')})`);
  ok(r[2]===cardPrice,`1 ${name} card price ${cardPrice} = trip page ${r[2]}`);
 }
 await p.goto(B+f+'.html#home');await p.waitForTimeout(300);
 await p.evaluate(()=>{document.querySelector('#trip-2 .img').click()});await p.waitForTimeout(300);
 ok(await p.evaluate(()=>location.hash)==='#deep-dive','1 tapping the card photo opens its trip');
 // 8 beach on classic
 await p.goto(B+f+'.html#the-classic');await p.waitForTimeout(700);
 const t0=await p.evaluate(()=>document.getElementById('tot').textContent);
 const btxt=await p.evaluate(()=>document.querySelector('#beach').parentElement.textContent);
 await p.evaluate(()=>document.querySelector('#beach').click());await p.waitForTimeout(500);
 const r8=await p.evaluate(()=>[document.querySelector('#beach').checked?'Added':'no',document.querySelector('.stats b').textContent,document.getElementById('tot').textContent,[...document.querySelectorAll('.day h3')].map(x=>x.textContent).join('|')]);
 ok(/Add beach nights/.test(btxt)&&/Added/.test(r8[0])&&r8[1]==='9'&&/extra nights by the sea/.test(r8[3]),`8 beach: "${btxt}" -> "${r8[0]}", nights ${r8[1]}, ${t0} -> ${r8[2]}`);
 ok(await sw()===w,`8 no sideways scroll after adding beach (${await sw()})`);
 // 5 booking title + summary + required
 await p.evaluate(()=>{const b=document.querySelector('[data-pay="pkg"]');b.click()});await p.waitForTimeout(300);
 const r5=await p.evaluate(()=>[document.querySelector('.sheet h3').textContent,(document.querySelector('.psum')||{}).textContent]);
 ok(/First Love, 9 nights/.test(r5[0])&&/9 nights/.test(r5[1]||''),`5 pay title "${r5[0]}" / summary "${r5[1]}"`);
 await p.evaluate(()=>document.querySelector('[data-pay2]').click());
 const t5=await toast();ok(/fill in/.test(t5)&&await p.evaluate(()=>!!document.querySelector('[data-pay2]')),`5 empty pay blocked (${t5})`);
 await p.fill('#pd','2027-03-14');await p.fill('#pn','Test Guest');await p.fill('#pw','+44 7000 000000');
 await p.evaluate(()=>document.querySelector('[data-pay2]').click());await p.waitForTimeout(300);
 ok(await p.evaluate(()=>/You're booked/.test(document.querySelector('.sheet').textContent)&&/9 nights/.test(document.querySelector('.sheet').textContent)),'5 filled pay confirms with 9 nights');
 await p.keyboard.press('Escape');
 // 2 day trip price
 await p.goto(B+(f==='fresh-short'?f+'.html#day-trips':f+'.html#home'));await p.waitForTimeout(400);
 const hasDay=await p.evaluate(()=>!!document.querySelector('[data-book="Hidden waterfalls by 4×4"]'));
 if(hasDay){
  await p.evaluate(()=>document.querySelector('[data-book="Hidden waterfalls by 4×4"]').click());await p.waitForTimeout(300);
  const price=async n=>{await p.evaluate(n=>document.querySelector(`[data-ba="${n}"]`).click(),n);await p.waitForTimeout(150);return p.evaluate(()=>document.querySelector('[data-pay="day"]').textContent)};
  const p1=await price(1),p2=await price(2),p3=await price(3);
  ok(/160/.test(p1)&&/160/.test(p2)&&/240/.test(p3),`2 waterfalls 1/2/3 people: ${p1} | ${p2} | ${p3}`);
  await price(1);
  await p.evaluate(()=>document.querySelector('[data-pay="day"]').click());
  const t2=await toast();ok(/fill in/.test(t2)&&await p.evaluate(()=>!!document.querySelector('#hotel')),'5 day booking with empty fields blocked');
  await p.fill('#hotel','Sample Guesthouse');await p.fill('#bn','Jake');await p.fill('#bw','+61 400 000 000');
  await p.evaluate(()=>document.querySelector('[data-bd="1"]').click());await p.waitForTimeout(150);
  ok(await p.evaluate(()=>document.querySelector('#hotel').value)==='Sample Guesthouse','5 typed hotel kept after changing the date');
  await p.evaluate(()=>document.querySelector('[data-pay="day"]').click());await p.waitForTimeout(200);
  const ps=await p.evaluate(()=>document.querySelector('.psum').textContent);
  ok(/1 person/.test(ps)&&/Sample Guesthouse/.test(ps)&&/day|[A-Z][a-z]+day/.test(ps),`5 day pay summary: ${ps}`);
  await p.keyboard.press('Escape');

 }
 // home question count
 await p.goto(B+f+'.html#home');await p.waitForTimeout(300);
 const qc=await p.evaluate(()=>{const e=document.querySelector('.kqh span');return e?e.textContent:'(none)'});
 ok(qc==='Question 1 of 5'||qc==='(none)',`3 home quiz card says "${qc}"`);
 // 6 footer + crew
 await p.evaluate(()=>document.querySelector('.fcols a[href="#safety"]').click());
 await p.waitForTimeout(300);ok(await p.evaluate(()=>location.hash==='#safety'&&!!document.querySelector('.sfp h1')),'6 footer Safety opens the Safety page');await p.goto(B+f+'.html#home');await p.waitForTimeout(300);
 await p.evaluate(()=>[...document.querySelectorAll('.fcols a')].find(x=>x.textContent==="Our crew").click());await p.waitForTimeout(2500);
 ok(await p.evaluate(()=>location.hash==='#crew'&&document.querySelectorAll('.gd').length>0),'6 footer Our crew opens the crew page');
 await p.evaluate(()=>{location.hash='home'});await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('.cm[data-crew]').click());
 ok(/profile/.test(await toast()),'6 crew card responds');
 // 10 USD
 const hasCur=await p.evaluate(()=>{const c=document.querySelector('button.cur');if(c&&c.offsetParent){c.click();return true}return false});
 if(hasCur){await p.waitForTimeout(200);ok(await p.evaluate(()=>/Show prices in/.test((document.querySelector('.sheet h3')||{}).textContent||'')),'10 USD opens the currency choice');await p.evaluate(()=>{const s=document.querySelector('.scrim');s&&s.click()})}
 ok(await sw()===w,`no sideways scroll on home (${await sw()})`);
 ok(errs.length===0,'no page errors '+errs.join('; '));
 await p.close();
}
console.log(`\n${fails} failures`);await b.close()})();
