const K="#14140F",O="#E3A13B",C="#F8E7C6",L="#BEFF50",G="#2F4A2A",T="#E46F5E",W="#FFFFFF";
const REST={y:0,sq:0,lean:0,head:0,hy:0,ear:0,lid:0,low:0,px:0,py:0,browL:0,browR:0,browA:0,smile:9,open:0,aL:8,aR:-8,rL:0,rR:0,tail:0};
// A pose is only numbers. "move" adds the rhythm on top.
const POSES={
 idle:{},
 hello:{aR:-98,rR:48,low:.0,open:.75,smile:12,browL:-4,browR:-4,head:-5,move:t=>({aR:Math.sin(t*11)*13,tail:Math.sin(t*6)*8})},
 talk:{smile:9,browL:-2,browR:-2,move:t=>({open:.35+.35*Math.sin(t*15)+.15*Math.sin(t*23),head:Math.sin(t*3)*3,aR:Math.sin(t*4)*10-14})},
 think:{head:9,px:6,py:-7,lid:.04,browL:-9,browR:-1,smile:3,aL:-34,rL:-6,move:t=>({head:Math.sin(t*1.6)*2,tail:Math.sin(t*2)*6})},
 yay:{open:1,smile:14,low:1,browL:-6,browR:-6,aL:100,aR:-100,rL:50,rR:50,ear:-6,move:t=>{const p=(t*1.55)%1,h=Math.sin(Math.min(1,p/.72)*Math.PI);return{y:-34*h,sq:p>.72?.13*Math.sin((p-.72)/.28*Math.PI):-.05*h,tail:h*16}}},
 oops:{smile:-7,browL:-5,browR:-5,browA:26,lid:0,py:6,ear:22,hy:5,sq:.05,aL:4,aR:-4,tail:-24,move:t=>({px:Math.sin(t*2.2)*5})},
 sleepy:{lid:1,smile:4,hy:7,head:7,ear:9,sq:.05,tail:-14,move:t=>({sq:Math.sin(t*1.7)*.03,hy:Math.sin(t*1.7)*3})},
 dance:{open:.6,smile:13,low:1,aL:80,aR:-80,rL:26,rR:26,move:t=>{const s=Math.sin(t*6.4);return{lean:s*9,head:-s*12,aL:s*18,aR:s*18,rL:s*20,rR:-s*20,y:-Math.abs(s)*7,tail:s*22}}}
};
let uid=0;
const PROPS={
 none:"",
 hat:`<path d="M34 52C70 34 170 34 206 52C212 60 202 66 194 62C150 48 90 48 46 62C38 66 28 60 34 52Z" fill="${G}"/><path d="M74 46C74 14 92 6 120 6C148 6 166 14 166 46C140 40 100 40 74 46Z" fill="${G}"/><path d="M74 46C100 40 140 40 166 46V34C140 28 100 28 74 34Z" fill="${L}"/>`,
 shades:`<path d="M56 74H184V84C184 104 172 110 156 110C142 110 132 102 129 88H111C108 102 98 110 84 110C68 110 56 104 56 84Z" fill="${K}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M68 82H80M140 82H152" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`,
 flower:`<g transform="translate(182 44)">${[0,72,144,216,288].map(a=>`<ellipse cy="-14" rx="10" ry="14" fill="${W}" transform="rotate(${a})"/>`).join("")}<circle r="8" fill="#F5C842"/></g>`,
 phones:`<path d="M36 96C30 -8 210 -8 204 96" fill="none" stroke="${K}" stroke-width="12"/><rect x="20" y="74" width="28" height="48" rx="13" fill="${K}"/><rect x="192" y="74" width="28" height="48" rx="13" fill="${K}"/><rect x="27" y="86" width="8" height="24" rx="4" fill="${L}"/><rect x="205" y="86" width="8" height="24" rx="4" fill="${L}"/>`
};
function markup(id,prop){
 const eye=(x,s)=>`<g><clipPath id="${id}${s}"><ellipse cx="${x}" cy="84" rx="22" ry="25"/></clipPath><ellipse cx="${x}" cy="84" rx="22" ry="25" fill="${W}"/><g clip-path="url(#${id}${s})"><g data-p="pup"><circle cx="${x}" cy="86" r="14.5" fill="${K}"/><circle cx="${x+5}" cy="80" r="5" fill="${W}"/></g></g><clipPath id="${id}${s}l"><ellipse cx="${x}" cy="84" rx="24" ry="27"/></clipPath><g clip-path="url(#${id}${s}l)"><rect data-p="lid" x="${x-24}" y="6" width="48" height="50" fill="${O}"/><ellipse data-p="low" cx="${x}" cy="150" rx="40" ry="38" fill="${O}"/></g><path data-p="lash" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round" data-x="${x}"/></g>`;
 return`<ellipse data-p="sh" cx="120" cy="248" rx="62" ry="6" fill="${K}" opacity=".13"/><g data-p="all">
<g data-p="tail"><path d="M150 226C204 236 222 204 206 176" fill="none" stroke="${O}" stroke-width="21" stroke-linecap="round"/><path d="M211 190Q210 183 206 176" fill="none" stroke="${K}" stroke-width="21" stroke-linecap="round"/></g>

<path data-p="aR" stroke="${O}" stroke-width="24" stroke-linecap="round"/><path data-p="aL" stroke="${O}" stroke-width="24" stroke-linecap="round"/>
<path d="M120 132C160 132 172 172 172 206C172 234 152 244 120 244C88 244 68 234 68 206C68 172 80 132 120 132Z" fill="${O}"/>
<path d="M120 168C140 168 146 188 146 208C146 230 136 236 120 236C104 236 94 230 94 208C94 188 100 168 120 168Z" fill="${C}"/>
<rect x="74" y="230" width="42" height="19" rx="9.5" fill="${O}"/><rect x="124" y="230" width="42" height="19" rx="9.5" fill="${O}"/>
<ellipse cx="159" cy="198" rx="5.5" ry="7.5" fill="${K}"/><ellipse cx="157" cy="218" rx="5" ry="6.5" fill="${K}"/><ellipse cx="82" cy="208" rx="5.5" ry="7.5" fill="${K}"/>
<g data-p="head"><path d="M74 146C96 164 144 164 166 146L170 164Q146 178 128 177L122 198L106 176Q86 174 70 164Z" fill="${L}"/>
<g data-p="eL"><path d="M42 74C28 40 34 16 54 16C76 16 94 30 98 46Z" fill="${O}"/><path d="M52 52C45 36 48 29 56 29C67 29 76 36 80 43Z" fill="${K}"/></g>
<g data-p="eR"><path d="M198 74C212 40 206 16 186 16C164 16 146 30 142 46Z" fill="${O}"/><path d="M188 52C195 36 192 29 184 29C173 29 164 36 160 43Z" fill="${K}"/></g>
<path d="M120 30C178 30 206 52 206 96C206 142 174 160 120 160C66 160 34 142 34 96C34 52 62 30 120 30Z" fill="${O}"/>
<ellipse cx="50" cy="112" rx="5" ry="7.5" fill="${K}"/><ellipse cx="190" cy="112" rx="5" ry="7.5" fill="${K}"/>
<ellipse cx="120" cy="44" rx="5" ry="8" fill="${K}"/><ellipse cx="107" cy="41" rx="4" ry="6" fill="${K}"/><ellipse cx="133" cy="41" rx="4" ry="6" fill="${K}"/>
${eye(84,"a")}${eye(156,"b")}
<path d="M120 104C132 98 160 102 160 128C160 148 142 155 120 155C98 155 80 148 80 128C80 102 108 98 120 104Z" fill="${C}"/>
<rect data-p="bL" x="68" y="46" width="24" height="9" rx="4.5" fill="${K}"/><rect data-p="bR" x="148" y="46" width="24" height="9" rx="4.5" fill="${K}"/>
<path d="M108 108Q120 102 132 108Q132 118 120 122Q108 118 108 108Z" fill="${K}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
<clipPath id="${id}m"><path data-p="mc"/></clipPath><path data-p="m" stroke="${K}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse data-p="tg" cx="120" cy="152" rx="11" ry="8" fill="${T}" clip-path="url(#${id}m)"/>
<g data-p="pr">${PROPS[prop||"none"]}</g></g></g>`}
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
class Kotiya{
 constructor(el,{pose="idle",prop="none",live=true}={}){
  this.el=el;el.setAttribute("viewBox","-20 -38 280 296");el.innerHTML=markup("k"+uid+++"_",prop);
  this.q={};el.querySelectorAll("[data-p]").forEach(n=>(this.q[n.dataset.p]??=[]).push(n));
  this.v={...REST,...POSES[pose]};delete this.v.move;this.s={};this.look=[0,0];this.pose=pose;this.t0=0;this.blink=2;this.live=live;this.draw(0)}
 prop(n){this.q.pr[0].innerHTML=PROPS[n]}
 set(p){this.pose=p;this.t0=null;if(still||!this.live){this.v={...REST,...POSES[p]};this.draw(p==="talk"?.1:0)}}
 step(now,dt){
  this.t0??=now;const t=now-this.t0,P=POSES[this.pose],g={...REST,...P};
  g.px+=this.look[0];g.py+=this.look[1];
  if(this.pose==="idle"){g.sq+=Math.sin(now*2)*.014;g.tail+=Math.sin(now*1.7)*9;g.head+=Math.sin(now*.9)*2+this.look[0]*.5}
  if(P.move){const m=P.move(t);for(const k in m)g[k]+=m[k]}
  // springs: every number overshoots a little and settles
  for(const k in REST){const w=k==="y"||k==="open"?30:15,z=k==="y"||k==="open"?1:.55;const a=(g[k]-this.v[k])*w*w-2*z*w*(this.s[k]||0);this.s[k]=(this.s[k]||0)+a*dt;this.v[k]+=this.s[k]*dt}
  if(now>this.blink+.16)this.blink=now+2+Math.random()*3;
  this.draw(now>this.blink&&this.pose!=="sleepy"&&g.low<.4?1:0)}
 draw(bl){
  const v=this.v,q=this.q,f=n=>n.toFixed(2),set=(k,a,x)=>q[k].forEach(n=>n.setAttribute(a,x));
  set("sh","rx",f(62+v.y*.6));
  set("all","transform",`translate(120 ${f(248+v.y)}) rotate(${f(v.lean)}) scale(${f(1+v.sq*.8)} ${f(1-v.sq)}) translate(-120 -248)`);
  set("tail","transform",`rotate(${f(v.tail)} 156 226)`);const arm=(x,sx,a,e)=>{const h=(55-a)*Math.PI/180,l=40+Math.max(-20,e);return`M${x} 178L${f(x+sx*Math.cos(h)*l)} ${f(178+Math.sin(h)*l)}`};set("aL","d",arm(82,-1,v.aL,v.rL));set("aR","d",arm(158,1,-v.aR,v.rR));
  set("head","transform",`translate(0 ${f(v.hy)}) rotate(${f(v.head)} 120 154)`);
  set("eL","transform",`rotate(${f(-v.ear)} 70 60)`);set("eR","transform",`rotate(${f(v.ear)} 170 60)`);
  set("pup","transform",`translate(${f(v.px)} ${f(v.py)})`);
  const lid=Math.min(1,Math.max(bl,v.lid)),low=Math.max(0,v.low),shut=lid>.93,joy=low>.85;
  set("lid","height",f(52+lid*54));set("low","transform",`translate(0 ${f(-low*58)})`);
  q.lash.forEach(n=>{const x=+n.dataset.x;n.setAttribute("stroke-width",7);n.setAttribute("d",joy?`M${x-17} 92Q${x} 68 ${x+17} 92`:shut?`M${x-16} 90Q${x} 101 ${x+16} 90`:"")});
  q.bL[0].setAttribute("transform",`translate(0 ${f(v.browL)}) rotate(${f(-v.browA)} 84 50)`);q.bR[0].setAttribute("transform",`translate(0 ${f(v.browR)}) rotate(${f(v.browA)} 156 50)`);
  const o=Math.max(0,v.open),y=131-(v.smile<0?-4:0),d=o<.08?`M105 ${y}Q120 ${f(y+v.smile)} 135 ${y}`:`M103 ${y-1}Q120 ${f(y+3)} 137 ${y-1}Q${f(136)} ${f(y+6+o*16)} 120 ${f(y+6+o*16)}Q104 ${f(y+6+o*16)} 103 ${y-1}Z`;
  set("m","d",d);set("m","fill",o<.08?"none":K);set("mc","d",d);set("tg","opacity",o>.35?1:0);set("tg","cy",f(y+8+o*13));
 }}
