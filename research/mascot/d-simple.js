const K="#14140F",O="#E3A13B",C="#F8E7C6",L="#BEFF50",G="#2F4A2A",T="#E46F5E",W="#fff";
const dots=a=>`<path fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" d="${a.map(([x,y])=>`M${x} ${y-1.5}v3`).join("")}"/>`;
const REST={y:0,sq:0,lean:0,head:0,hy:0,ear:0,px:0,py:0,open:0,aL:0,aR:0,tail:0};
const POSES={
 idle:{eye:"open"},
 hello:{eye:"open",aR:1,open:.8,head:-4,move:t=>({aR:Math.sin(t*10)*.12,tail:Math.sin(t*5)*6})},
 talk:{eye:"open",move:t=>({open:.45+.4*Math.sin(t*15)+.15*Math.sin(t*23),head:Math.sin(t*3)*3})},
 think:{eye:"open",mouth:"flat",head:7,px:3.5,py:-4,move:t=>({head:Math.sin(t*1.6)*2,tail:Math.sin(t*2)*5})},
 yay:{eye:"happy",open:1,aL:1,aR:1,ear:-6,move:t=>{const p=(t*1.5)%1,h=Math.sin(Math.min(1,p/.72)*Math.PI);return{y:-22*h,sq:p>.72?.12*Math.sin((p-.72)/.28*Math.PI):-.05*h,tail:h*12}}},
 dance:{eye:"happy",open:.7,aL:.8,aR:.8,move:t=>{const s=Math.sin(t*6.2);return{lean:s*8,head:-s*10,aL:s*.2,aR:-s*.2,y:-Math.abs(s)*5,tail:s*16}}},
 oops:{eye:"open",mouth:"sad",py:3,ear:20,hy:3,sq:.04,tail:-12,move:t=>({px:Math.sin(t*2.2)*3})},
 sleepy:{eye:"sleepy",hy:4,head:6,ear:8,sq:.04,tail:-8,move:t=>({sq:Math.sin(t*1.7)*.025,hy:Math.sin(t*1.7)*2})}
};
const PROPS={none:"",
 hat:`<path d="M46 52q54-14 108 0l-6 6q-48-10-96 0z" fill="${G}"/><path d="M62 50q4-32 38-32q34 0 38 32z" fill="${G}"/><path d="M63 44q37-8 74 0" stroke="${L}" stroke-width="5" fill="none"/>`,
 shades:`<path d="M71 76h14a9 9 0 0 1 9 8h12a9 9 0 0 1 9-8h14a9 9 0 0 1 9 9v2a9 9 0 0 1-9 9h-14a9 9 0 0 1-9-8h-12a9 9 0 0 1-9 8h-14a9 9 0 0 1-9-9v-2a9 9 0 0 1 9-9z" fill="${K}"/><path d="M69 82h8M113 82h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
 flower:`<g transform="translate(146 52)">${[0,72,144,216,288].map(a=>`<ellipse cy="-9" rx="6.5" ry="10" fill="#fff" stroke="${K}" stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#F5C842"/></g>`,
 phones:`<path d="M42 84C40 6 160 6 158 84" fill="none" stroke="${K}" stroke-width="8"/><rect x="30" y="72" width="20" height="36" rx="9" fill="${K}"/><rect x="150" y="72" width="20" height="36" rx="9" fill="${K}"/><rect x="34" y="80" width="6" height="19" rx="3" fill="${L}"/><rect x="160" y="80" width="6" height="19" rx="3" fill="${L}"/>`};
const EYES={open:[`<g data-p="bl"><ellipse cx="78" cy="86" rx="14" ry="16" fill="#fff"/><ellipse cx="122" cy="86" rx="14" ry="16" fill="#fff"/><g data-p="pup"><circle cx="79" cy="87" r="9" fill="${K}"/><circle cx="121" cy="87" r="9" fill="${K}"/><circle cx="82" cy="83.5" r="3" fill="#fff"/><circle cx="124" cy="83.5" r="3" fill="#fff"/></g></g>`,`<g data-p="bl"><g data-p="pup"><ellipse cx="76" cy="87" rx="9" ry="11" fill="${K}"/><ellipse cx="124" cy="87" rx="9" ry="11" fill="${K}"/><circle cx="79" cy="83" r="3.2" fill="#fff"/><circle cx="127" cy="83" r="3.2" fill="#fff"/></g></g>`],
 happy:`<path d="M68 90q10-13 20 0M112 90q10-13 20 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
 sleepy:`<path d="M68 87q10 7 20 0M112 87q10 7 20 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`};
const arm=(s,x,y)=>{const d=s=="aL"?-1:1;return`<path data-p="${s}" d="M${x} ${y}Q${x+d*28} ${y-6} ${x+d*42} ${y-38}" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/>`};
const markup=(prop,lv)=>`<g data-p="all"><path data-p="tail" d="M136 180C168 182 180 162 168 144" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/>
${arm("aL",74,152)}${arm("aR",126,152)}
<path d="M100 128C130 128 146 150 146 182C146 193 138 198 126 198H74C62 198 54 193 54 182C54 150 70 128 100 128Z" fill="${O}"/>
<path d="M100 148C114 148 122 164 122 184V198H78V184C78 164 86 148 100 148Z" fill="${C}"/>
<g data-p="head"><path d="M66 128H134L126 150Q116 154 108 154L100 170L92 154Q84 154 74 150Z" fill="${L}"/>
<g data-p="eL"><circle cx="57" cy="49" r="18" fill="${O}"/><circle cx="56" cy="48" r="9.5" fill="${K}"/></g><g data-p="eR"><circle cx="143" cy="49" r="18" fill="${O}"/><circle cx="144" cy="48" r="9.5" fill="${K}"/></g>
<path d="M100 34C140 34 160 58 160 88C160 120 134 138 100 138C66 138 40 120 40 88C40 58 60 34 100 34Z" fill="${O}"/>
<ellipse cx="100" cy="113" rx="31" ry="21" fill="${C}"/>
${dots(lv?[[86,50],[100,54],[114,50]]:[[84,48],[100,56],[116,48],[52,98],[148,98]])}
<g data-p="eyes"></g>
<path d="M93 101h14q-7 9-7 9q0 0-7-9z" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
<path data-p="m" stroke="${K}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path data-p="tg" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
<g data-p="pr">${PROPS[prop]}</g></g></g>`;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
class Kotiya{
 constructor(el,{pose="idle",prop="none",live=true,lv=0}={}){this.lv=lv;
  this.el=el;el.setAttribute("viewBox","-4 -14 212 216");el.innerHTML=markup(prop,lv);this.q={};el.querySelectorAll("[data-p]").forEach(n=>this.q[n.dataset.p]=n);
  this.s={};this.look=[0,0];this.live=live;this.blink=2;this.set(pose);this.v={...REST};for(const k in REST)if(k in POSES[pose])this.v[k]=POSES[pose][k];this.draw(0)}
 prop(n){this.q.pr.innerHTML=PROPS[n]}
 set(p){this.pose=p;this.t0=null;const e=POSES[p].eye;if(e!==this.eye){this.eye=e;this.q.eyes.innerHTML=e==="open"?EYES.open[this.lv]:EYES[e];this.q.bl=this.q.eyes.querySelector("[data-p=bl]");this.q.pup=this.q.eyes.querySelector("[data-p=pup]")}
  if(this.v&&(still||!this.live)){for(const k in REST)this.v[k]=POSES[p][k]??REST[k];if(p==="talk")this.v.open=.6;this.draw(0)}}
 step(now,dt){
  this.t0??=now;const t=now-this.t0,P=POSES[this.pose],g={...REST};for(const k in REST)if(k in P)g[k]=P[k];
  g.px+=this.look[0];g.py+=this.look[1];
  if(this.pose==="idle"){g.sq+=Math.sin(now*2)*.013;g.tail+=Math.sin(now*1.7)*7;g.head+=Math.sin(now*.9)*2+this.look[0]*.7}
  if(P.move){const m=P.move(t);for(const k in m)g[k]+=m[k]}
  for(const k in REST){const f=k==="y"||k==="open",w=f?30:15,z=f?1:.55,a=(g[k]-this.v[k])*w*w-2*z*w*(this.s[k]||0);this.s[k]=(this.s[k]||0)+a*dt;this.v[k]+=this.s[k]*dt}
  if(now>this.blink+.15)this.blink=now+2+Math.random()*3;this.draw(now>this.blink?1:0)}
 draw(b){const v=this.v,q=this.q,f=n=>n.toFixed(2),tr=(k,s)=>q[k]&&q[k].setAttribute("transform",s);
  tr("all",`translate(100 ${f(197+v.y)}) rotate(${f(v.lean)}) scale(${f(1+v.sq*.8)} ${f(1-v.sq)}) translate(-100 -197)`);
  tr("tail",`rotate(${f(v.tail)} 138 180)`);
  // arms rest hidden behind the body, exactly like today, and swing up when needed
  const A=(k,x,d)=>{const a=v[k],z=Math.max(.2,Math.min(1.05,.2+a*.8));tr(k,`translate(${x} 152) rotate(${f(d*62*(1-a))}) scale(${f(z)}) translate(${-x} -152)`)};A("aL",74,-1);A("aR",126,1);
  tr("head",`translate(0 ${f(v.hy)}) rotate(${f(v.head)} 100 132)`);tr("eL",`rotate(${f(-v.ear)} 72 62)`);tr("eR",`rotate(${f(v.ear)} 128 62)`);
  tr("pup",`translate(${f(Math.max(-3.6,Math.min(3.6,v.px)))} ${f(Math.max(-4,Math.min(4,v.py)))})`);tr("bl",b?"translate(0 79) scale(1 .1)":"");
  const o=Math.max(0,v.open),P=POSES[this.pose].mouth,d=o>.1?`M89 113Q100 ${f(116)} 111 113Q110 ${f(117+o*12)} 100 ${f(117+o*12)}Q90 ${f(117+o*12)} 89 113Z`:P==="flat"?"M93 119H107":P==="sad"?"M91 120Q100 112 109 120":"M89 116Q100 126 111 116";
  q.m.setAttribute("d",d);q.m.setAttribute("fill",o>.1?K:"none");q.tg.setAttribute("d",o>.45?`M96 ${f(115+o*11)}q4 -2 8 0`:"")}
}
