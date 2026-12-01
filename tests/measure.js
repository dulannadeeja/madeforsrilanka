const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(process.env.MFSL_URL||'http://localhost:8811/website/fresh-short.html')+'';
const out={};for(const [w,h] of [[390,844],[1280,860]]){const p=await b.newPage({viewport:{width:w,height:h}});
for(const pg of ['home','all-trips','full-island','car-hire','place/sigiriya']){await p.goto(U+'#'+pg);await p.waitForTimeout(900);
 out[w+' '+pg]=await p.evaluate(()=>{const vis=el=>{const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const app=document.getElementById('app')||document.body;
  const btn=[...app.querySelectorAll('button,a,select,input,summary')].filter(vis);
  const inl=e=>e.tagName==='A'&&!e.classList.contains('btn')&&/^(P|LI|SMALL|SPAN|TD|B)$/.test(e.parentElement.tagName)&&e.parentElement.textContent.trim().length>e.textContent.trim().length+3;const small=btn.filter(e=>{const r=e.getBoundingClientRect();return r.height<43.5&&!inl(e)&&!e.closest('.maplibregl-ctrl,.maplibregl-ctrl-attrib')});window.__s=small.slice(0,8).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().height)+' '+e.textContent.trim().slice(0,25));
  const tx=[...app.querySelectorAll('p,li,span,small,td,label,b,a,button')].filter(e=>vis(e)&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2));
  const fs=tx.map(e=>parseFloat(getComputedStyle(e).fontSize));
  const lt14=fs.filter(f=>f<14).length,lt13=fs.filter(f=>f<13).length;
  const words=(app.innerText||'').split(/\s+/).filter(Boolean).length;
  const sample=(app.innerText.match(/sample/gi)||[]).length;
  return {ex:window.__s,screens:Math.round(document.documentElement.scrollHeight/innerHeight),controls:btn.length,smallTap:small.length,texts:fs.length,under14:lt14,under13:lt13,words,sampleWords:sample}})}
await p.close()}
for(const k in out)console.log(k,JSON.stringify(out[k]));await b.close()})();
