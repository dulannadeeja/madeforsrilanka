const K="#14140F",O="#E3A13B",C="#F8E7C6",L="#BEFF50",G="#2F4A2A",T="#E46F5E",W="#fff";
// Same spots, same places as today. Each rosette is 4 marks, like today, a little bolder, and each group is ONE path.
const spots=a=>`<path fill="none" stroke="${K}" stroke-width="3.1" stroke-linecap="round" d="${a.map(([x,y,r,s])=>[[0,15],[92,8],[178,13],[268,5]].map(([d,w])=>{const p=q=>{const t=(s+d+q)*Math.PI/180;return(x+Math.cos(t)*r).toFixed(1)+" "+(y+Math.sin(t)*r).toFixed(1)};return`M${p(-w)}A${r} ${r} 0 0 1 ${p(w)}`}).join("")).join("")}"/>`;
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
const EYES={open:`<g data-p="bl"><ellipse cx="78" cy="86" rx="11.5" ry="13.5" fill="#fff" stroke="${K}" stroke-width="3"/><ellipse cx="122" cy="86" rx="11.5" ry="13.5" fill="#fff" stroke="${K}" stroke-width="3"/><g data-p="pup"><circle cx="78" cy="87.5" r="7.8" fill="${K}"/><circle cx="122" cy="87.5" r="7.8" fill="${K}"/><circle cx="80.8" cy="84.2" r="2.8" fill="#fff"/><circle cx="124.8" cy="84.2" r="2.8" fill="#fff"/></g></g>`,
 happy:`<path d="M68 90q10-13 20 0M112 90q10-13 20 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
 sleepy:`<path d="M68 87q10 7 20 0M112 87q10 7 20 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`};
const arm=(s,x,y)=>{const d=s=="aL"?-1:1,a=x+d*40,b=y-34;return`<g data-p="${s}"><path d="M${x} ${y}Q${x+d*28} ${y-6} ${a} ${b}" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><ellipse cx="${a}" cy="${b-5}" rx="12" ry="13" fill="${O}" stroke="${K}" stroke-width="3"/><ellipse cx="${a}" cy="${b-3}" rx="5" ry="6" fill="${C}"/></g>`};
const markup=prop=>`<g data-p="all">
<g data-p="tail"><path d="M136 180C168 182 180 162 168 144" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M166 144l1.500 1.500M174 153l-.5 2M165 159l-1 1.500M169 169l-2 1.500" stroke="${K}" stroke-width="3.400" stroke-linecap="round"/></g>
${arm("aL",74,152)}${arm("aR",126,152)}
<path d="M100 128C130 128 146 150 143 184C142 194 134 197 124 197H76C66 197 58 194 57 184C54 150 70 128 100 128Z" fill="${O}"/>
<path d="M100 148C112 148 120 164 120 186V194H80V186C80 164 88 148 100 148Z" fill="${C}"/>
${spots([[69,170,5,60],[132,168,5,20]])}
<ellipse cx="80" cy="191" rx="14" ry="8.500" fill="${O}" stroke="${K}" stroke-width="3"/><ellipse cx="120" cy="191" rx="14" ry="8.500" fill="${O}" stroke="${K}" stroke-width="3"/>
<g data-p="head"><path d="M70 128Q100 146 130 128L122 154Q113 151 105 150L108 163L90 168L97 150Q88 151 78 154Z" fill="${L}"/>
<g data-p="eL"><circle cx="57" cy="49" r="18" fill="${O}"/><circle cx="56" cy="48" r="9.500" fill="${K}"/></g><g data-p="eR"><circle cx="143" cy="49" r="18" fill="${O}"/><circle cx="144" cy="48" r="9.500" fill="${K}"/></g>
<path d="M100 34C140 34 160 58 160 88C160 120 134 138 100 138C66 138 40 120 40 88C40 58 60 34 100 34Z" fill="${O}"/>
<ellipse cx="100" cy="112" rx="30" ry="21" fill="${C}"/>
${spots([[82,52,5,30],[118,52,5,90],[100,63,4.5,30],[55,94,4.8,0],[145,94,4.8,60],[59,72,4,40],[141,72,4,20]])}
<g data-p="eyes"></g>
<path d="M93 101h14q-7 9-7 9q0 0-7-9z" fill="${K}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
<path data-p="m" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path data-p="tg" fill="none" stroke="${T}" stroke-width="3.500" stroke-linecap="round"/>
<path d="M70 110l-16-3M70 116l-16 2M130 110l16-3M130 116l16 2" stroke="${K}" stroke-width="2.200" stroke-linecap="round" opacity=".55"/>
<g data-p="pr">${PROPS[prop]}</g></g></g>`.replace(/(\.\d*?)0+(?=")/g,"$1");
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
class Kotiya{
 constructor(el,{pose="idle",prop="none",live=true}={}){
  this.el=el;el.setAttribute("viewBox","-4 -14 212 216");el.innerHTML=markup(prop);this.q={};el.querySelectorAll("[data-p]").forEach(n=>this.q[n.dataset.p]=n);
  this.s={};this.look=[0,0];this.live=live;this.blink=2;this.set(pose);this.v={...REST};for(const k in REST)if(k in POSES[pose])this.v[k]=POSES[pose][k];this.draw(0)}
 prop(n){this.q.pr.innerHTML=PROPS[n]}
 set(p){this.pose=p;this.t0=null;const e=POSES[p].eye;if(e!==this.eye){this.eye=e;this.q.eyes.innerHTML=EYES[e];this.q.bl=this.q.eyes.querySelector("[data-p=bl]");this.q.pup=this.q.eyes.querySelector("[data-p=pup]")}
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
  const o=Math.max(0,v.open),P=POSES[this.pose].mouth,d=o>.1?`M89 113Q100 ${f(116)} 111 113Q110 ${f(117+o*12)} 100 ${f(117+o*12)}Q90 ${f(117+o*12)} 89 113Z`:P==="flat"?"M93 117H107":P==="sad"?"M91 120Q100 112 109 120":"M88 112q6 7 12 0q6 7 12 0";
  q.m.setAttribute("d",d);q.m.setAttribute("fill",o>.1?K:"none");q.tg.setAttribute("d",o>.45?`M96 ${f(115+o*11)}q4 -2 8 0`:"")}
}
