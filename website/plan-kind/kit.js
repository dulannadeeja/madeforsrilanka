/* Shared kit for the Plan your kind of trip directions. Copied from fresh-short.html (2026-12-08): Kotiya's drawing (leo), poses, lines and data. Lines are DRAFT (decisions.md 2026-12-06). Prices are samples. */
const L_INK="#14140F",L_OCH="#E3A13B",L_CRE="#F8E7C6",L_LIME="#BEFF50",L_FOR="#2F4A2A";
const ros=(x,y,r)=>rosette(x,y,r,L_INK);const rosette=(x,y,r,c)=>{const a0=((x*37+y*13)%90),B=[[0,.56],[92,.44],[178,.52],[268,.38]];return B.map(([d,s])=>{const a=(a0+d)*Math.PI/180,cx=(x+Math.cos(a)*r).toFixed(2),cy=(y+Math.sin(a)*r).toFixed(2);return `<ellipse cx="${cx}" cy="${cy}" rx="${(r*s).toFixed(2)}" ry="${(r*.3).toFixed(2)}" fill="${c}" transform="rotate(${(a0+d+90).toFixed(1)} ${cx} ${cy})"/>`}).join("")};
function leoEyes(t){const E=[[78,86],[122,86]];
 if(t==="happy")return E.map(e=>`<path d="M${e[0]-9} ${e[1]+3} q9 -11 18 0" fill="none" stroke="${L_INK}" stroke-width="5" stroke-linecap="round"/>`).join("");
 if(t==="sleepy")return E.map(e=>`<path d="M${e[0]-9} ${e[1]+2} q9 6 18 0" fill="none" stroke="${L_INK}" stroke-width="5" stroke-linecap="round"/>`).join("");
 const dx=t==="look"?4:0,dy=t==="look"?-3:0,b=t==="wide"?1.25:1;
 return E.map(e=>`<ellipse cx="${e[0]}" cy="${e[1]}" rx="${10*b}" ry="${12*b}" fill="#fff" stroke="${L_INK}" stroke-width="3"/><circle cx="${e[0]+dx}" cy="${e[1]+2+dy}" r="${(t==="oops"?3.5:6)*b}" fill="${L_INK}"/><circle cx="${e[0]+dx+2.5}" cy="${e[1]-1+dy}" r="2" fill="#fff"/>`).join("")}
function leoMouth(t){
 if(t==="open")return `<path d="M90 113 q10 16 20 0 z" fill="${L_INK}"/><path d="M95 119 q5 4 10 0" fill="none" stroke="#E46F5E" stroke-width="3" stroke-linecap="round"/>`;
 if(t==="o")return `<ellipse cx="100" cy="117" rx="4.5" ry="5.5" fill="${L_INK}"/>`;
 if(t==="flat")return `<path d="M93 116 h14" stroke="${L_INK}" stroke-width="4" stroke-linecap="round"/>`;
 return `<path d="M88 112 q6 7 12 0 q6 7 12 0" fill="none" stroke="${L_INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}
function leoProp(p){
 /* paws for Kotiya's stage (Dulan, 2026-12-06): a thinking paw and a waving paw; body colours, not props */
 if(p==="think")return `<ellipse cx="128" cy="136" rx="12" ry="9" fill="${L_OCH}" stroke="${L_INK}" stroke-width="3"/>`;
 if(p==="wave")return `<g class="lk-wave"><path d="M72 146 Q46 134 40 104" fill="none" stroke="${L_OCH}" stroke-width="18" stroke-linecap="round"/><ellipse cx="40" cy="98" rx="12" ry="14" fill="${L_OCH}" stroke="${L_INK}" stroke-width="3"/><ellipse cx="40" cy="101" rx="5" ry="6" fill="${L_CRE}"/></g>`;
 if(p==="bino")return `<rect x="80" y="150" width="17" height="22" rx="7" fill="${L_INK}"/><rect x="103" y="150" width="17" height="22" rx="7" fill="${L_INK}"/><rect x="95" y="156" width="10" height="7" fill="${L_INK}"/><circle cx="88.5" cy="168" r="4" fill="#6D8BA6"/><circle cx="111.5" cy="168" r="4" fill="#6D8BA6"/>`;
 if(p==="shades")return `<rect x="62" y="76" width="32" height="20" rx="9" fill="${L_INK}"/><rect x="106" y="76" width="32" height="20" rx="9" fill="${L_INK}"/><path d="M94 84 h12" stroke="${L_INK}" stroke-width="4"/><path d="M68 80 l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
 if(p==="flower")return `<g transform="translate(146 52)">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-9" rx="6.5" ry="10" fill="#fff" stroke="${L_INK}" stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#F5C842"/></g>`;
 if(p==="phones")return `<path d="M50 74 q0 -58 50 -58 q50 0 50 58" fill="none" stroke="${L_INK}" stroke-width="7" stroke-linecap="round"/><rect x="38" y="66" width="20" height="30" rx="9" fill="${L_INK}"/><rect x="142" y="66" width="20" height="30" rx="9" fill="${L_INK}"/><rect x="40" y="72" width="6" height="18" rx="3" fill="${L_LIME}"/><rect x="154" y="72" width="6" height="18" rx="3" fill="${L_LIME}"/>`;
 if(p==="hat")return `<path d="M46 52 q54 -14 108 0 l-6 6 q-48 -10 -96 0 z" fill="${L_FOR}"/><path d="M62 50 q4 -32 38 -32 q34 0 38 32 z" fill="${L_FOR}"/><path d="M63 44 q37 -8 74 0" stroke="${L_LIME}" stroke-width="5" fill="none"/>`;
 if(p==="food")return `<ellipse cx="100" cy="172" rx="40" ry="11" fill="#4E8A3A"/><path d="M62 172 h76" stroke="#2F5E25" stroke-width="2"/><ellipse cx="100" cy="166" rx="22" ry="10" fill="#fff" stroke="${L_INK}" stroke-width="2"/><circle cx="122" cy="168" r="6" fill="#C9662B"/><circle cx="79" cy="169" r="5" fill="#E8B23E"/><ellipse cx="72" cy="166" rx="9" ry="6" fill="${L_OCH}" stroke="${L_INK}" stroke-width="2.5"/><ellipse cx="128" cy="166" rx="9" ry="6" fill="${L_OCH}" stroke="${L_INK}" stroke-width="2.5"/>`;
 return ""}
function leo(o={}){const e=o.eyes||"open",m=o.mouth||"smile",t=o.tilt||0,P=o.prop||"",up=["shades","flower","phones","hat"].includes(P);
 const svg=`<svg viewBox="${o.head?"24 16 152 152":"0 0 200 200"}" role="img" aria-label="${o.label||"Kotiya, our leopard guide"}">
 <path d="M58 196 C54 150 70 128 100 128 C130 128 146 150 142 196 Z" fill="${L_OCH}"/>
 <path d="M80 196 C80 164 88 148 100 148 C112 148 120 164 120 196 Z" fill="${L_CRE}"/>
 <path class="lk-tail" d="M140 186 C172 186 182 160 168 140 C160 128 150 136 158 146 C166 158 156 172 140 170" fill="${L_OCH}"/>
 ${ros(66,170,5)+ros(134,166,5)+ros(70,148,4)+ros(162,150,3.5)}
 <ellipse cx="80" cy="192" rx="13" ry="8" fill="${L_OCH}" stroke="${L_INK}" stroke-width="3"/><ellipse cx="120" cy="192" rx="13" ry="8" fill="${L_OCH}" stroke="${L_INK}" stroke-width="3"/>
 <path d="M70 132 Q100 146 130 132 L120 156 Q100 150 80 156 Z" fill="${L_LIME}"/><path d="M100 146 l-10 22 l18 -6 z" fill="${L_LIME}"/>
 <g class="lk-head"><g transform="rotate(${t} 100 100)">
 <circle cx="58" cy="50" r="17" fill="${L_OCH}"/><circle cx="142" cy="50" r="17" fill="${L_OCH}"/><circle cx="58" cy="52" r="8" fill="${L_INK}"/><circle cx="142" cy="52" r="8" fill="${L_INK}"/>
 <path d="M100 34 C140 34 160 58 160 88 C160 120 134 138 100 138 C66 138 40 120 40 88 C40 58 60 34 100 34 Z" fill="${L_OCH}"/>
 <ellipse cx="100" cy="112" rx="30" ry="21" fill="${L_CRE}"/>
 ${ros(84,52,4.5)+ros(112,50,4.5)+ros(100,64,3.5)+ros(56,96,4)+ros(144,96,4)+ros(62,72,3.5)+ros(140,72,3.5)}
 <g class="lk-eyes">${leoEyes(e)}</g>
 <path d="M93 101 h14 q-7 9 -7 9 q0 0 -7 -9 z" fill="${L_INK}" stroke="${L_INK}" stroke-width="3" stroke-linejoin="round"/>
 ${leoMouth(m)}
 <path d="M70 110 l-16 -3 M70 116 l-16 2 M130 110 l16 -3 M130 116 l16 2" stroke="${L_INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
 ${e==="oops"?`<path d="M152 70 q6 10 0 14 q-6 -4 0 -14z" fill="#7FB7E6" stroke="${L_INK}" stroke-width="2"/>`:""}
 ${e==="wide"?`<path d="M34 40 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 z" fill="${L_LIME}" stroke="${L_INK}" stroke-width="2"/><path d="M160 26 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 z" fill="${L_LIME}" stroke="${L_INK}" stroke-width="2"/>`:""}
 ${e==="sleepy"?`<text x="150" y="40" font-family="Onest" font-weight="600" font-size="18" fill="${L_INK}">z</text><text x="164" y="26" font-family="Onest" font-weight="600" font-size="13" fill="${L_INK}">z</text>`:""}
 ${up?leoProp(P):""}</g></g>${up?"":leoProp(P)}${o.low?leoProp(o.low):""}</svg>`;return o.sticker?stick(svg):svg}
const VIBES=[["wild","Wildlife","Leopards and elephants","yala-main"],["beach","Beaches","Warm sea, whales, surf","mirissa-main"],["hist","Temples and kings","Sigiriya, Kandy, old cities","sigiriya-main"],["tea","Tea hills","Trains and cool mornings","hero_tea_estate"],["adv","Adventure","4×4, waterfalls, hikes","suv"],["loc","Local life","Village food and homestays","kandy-main"]];
const KDREAM={wild:"Spot a leopard at sunrise",beach:"Meet a blue whale at dawn",hist:"Climb the palace on a rock",tea:"Wake up above the clouds",adv:"Find hidden waterfalls",loc:"Cook rice and curry with a family"};
const KSEASON={"dec-mar":[11,0,1,2],"apr-may":[3,4],"jun-sep":[5,6,7,8],"oct-nov":[9,10]};
const KSEASON_T={"dec-mar":"Dec–Mar","apr-may":"Apr–May","jun-sep":"Jun–Sep","oct-nov":"Oct–Nov"};
const KPOSE={none:{eyes:"look",mouth:"flat",prop:"think",tilt:-7},wild:{eyes:"look",mouth:"smile",prop:"bino",tilt:3},beach:{eyes:"happy",mouth:"open",prop:"shades",low:"wave",tilt:-4},hist:{eyes:"look",mouth:"smile",prop:"hat",tilt:-5},tea:{eyes:"happy",mouth:"smile",prop:"flower",tilt:5},adv:{eyes:"wide",mouth:"open",prop:"hat",tilt:-6},loc:{eyes:"happy",mouth:"open",prop:"food",tilt:4},
 friends:{eyes:"wide",mouth:"open",prop:"shades",tilt:6},couples:{eyes:"happy",mouth:"smile",prop:"flower",tilt:-6},families:{eyes:"open",mouth:"open",prop:"bino",tilt:5},slow:{eyes:"sleepy",mouth:"smile",tilt:-3},solo:{eyes:"look",mouth:"smile",prop:"hat",tilt:4},season:{eyes:"happy",mouth:"open",tilt:-4},x:{eyes:"look",mouth:"flat",prop:"think",tilt:-8}};
const WHO=[
 {k:"friends",why:"Includes the hidden falls. Add a 4×4 day and beach nights.",t:"Friends",s:"Adventure and fun",img:"suv",f:{eyes:"wide",mouth:"open",prop:"phones"},a:"dance",
  say:"Friends? Yes! 4×4 waterfalls, a rock to climb, beach nights.",
  m:[["adv",0],["adv",1],["soc",0]],trip:2,pre:{who:"friends",sel:["adv","beach"]},cta:"Plan a friends trip"},
 {k:"couples",why:"The big highlights for two. Add 2 beach nights at the end.",t:"Couples",s:"Romance and sunsets",img:"galle-main",f:{eyes:"happy",mouth:"smile",prop:"flower"},a:"love",
  say:"In love? Yes! Sunsets, dinner on the sand, misty mornings.",
  m:[["rom",0],["rom",1],["calm",1]],trip:1,pre:{who:"couple",sel:["beach"]},cta:"Plan a trip for two"},
 {k:"families",why:"Elephants, a jeep safari, the train and turtles. Short drives.",t:"Families",s:"Nature, wildlife, culture",img:"yala-main",f:{eyes:"wide",mouth:"open",prop:"bino"},a:"jump",
  say:"With kids? Yes! Leopards, elephants and a train through tea hills.",
  m:[["wild",0],["wild",1],["calm",0]],trip:5,pre:{who:"family",sel:["wild"]},cta:"Plan a family trip"},
 {k:"slow",why:"Old capitals, cave temples and tea country, with gentle walks.",t:"Slow and easy",s:"Culture at a gentle pace",img:"kandy-main",f:{eyes:"happy",mouth:"smile",prop:"shades"},a:"sway",
  say:"No rush? Yes! Temples, old cities and tea country, slowly.",
  m:[["loc",1],["calm",0],["calm",1]],trip:7,pre:{who:"slow",sel:["tea","hist"]},cta:"Plan a slow trip"},
 {k:"solo",why:"",t:"Solo",s:"Your own pace",img:"",f:{eyes:"happy",mouth:"open",prop:"hat"},a:"wave",
  say:"Solo? Yes! Your own pace, a local at the wheel.",
  m:[["adv",1],["loc",1],["calm",0]],trip:1,pre:{who:"solo",sel:["adv","loc"]},cta:"Plan a solo trip"}];
const KSAY={none:"Hello, I'm Kotiya! What calls you? Tap a picture.",
 wild:"Leopards at sunrise? That's my home. Let's go look.",beach:"Whales and warm sea! I'll bring my sunglasses.",hist:"A palace on a rock! The climb is fun.",tea:"Cool tea hills, high above the clouds. Lovely.",adv:"Hidden waterfalls! Hold on, the road is bumpy.",loc:"Rice and curry with a family. My favourite kind of day.",
 frag:{wild:"leopards",beach:"the sea",hist:"old kings",tea:"tea hills",adv:"waterfalls",loc:"village food"},
 pair:[(a,b)=>`${a[0].toUpperCase()+a.slice(1)} and ${b}? Great mix. I know trips for both.`,(a,b)=>`Ooh, ${a} and ${b}. Let me find the right trip.`,(a,b)=>`${a[0].toUpperCase()+a.slice(1)} plus ${b}. Good taste! Look at these trips.`],
 "dec-mar":"December to March? A good time for the south coast beaches.","apr-may":"April and May? The east coast beaches start their season.","jun-sep":"June to September? The east coast is the beach side then.","oct-nov":"October and November? The south coast season is starting.",x:"Not sure yet? That's fine. I'll show trips for any month.",
 res:"Here are 3 trips I'd start with. The middle one fits you most."};
/* Sample result for the mockups only (trip names are real; prices and "why" lines are SAMPLES, not the live match). */
const KPICKS=[
 {role:"Shorter",name:"Leopards & Whales",plain:"6-Day Sri Lanka Wildlife & Whale Tour",n:5,img:"yala-main",why:["Day 2 · Spot a leopard at sunrise in Yala","Day 6 · Blue whales at dawn off Mirissa"],from:1290},
 {role:"Best fit",name:"First Love",plain:"1-Week Sri Lanka Tour with Driver-Guide",n:7,img:"sigiriya-main",why:["Day 2 · Climb the palace on a rock","Day 5 · A leopard safari in Yala"],from:1910},
 {role:"Longer",name:"Two Weeks in Paradise",plain:"2-Week Sri Lanka Tour with Beach Days",n:14,img:"mirissa-main",why:["Day 6 · Yala at sunrise","Day 9–13 · 5 days on the coast · Mirissa"],from:3420}];
const KFOR={solo:"for 1",slow:"for 1",couples:"for 2",friends:"for 2",families:"for 2 adults + 1 child"};

/* Kotiya group scenes, copied exactly from fresh-short.html (lp, leoGroup), 2026-12-09 */
function lp(o,x,y,w){return leo({...o,label:""}).replace("<svg ",`<svg x="${x}" y="${y}" width="${w}" height="${w}" overflow="visible" `)}
function leoGroup(k){const I2="#14140F",LI="#BEFF50";let b="";
 if(k==="friends")b=lp({eyes:"happy",mouth:"open",prop:"phones"},-6,58,132)+lp({eyes:"happy",mouth:"open",prop:"hat"},174,58,132)+lp({eyes:"wide",mouth:"open"},78,30,150)
  +`<path class="g-sp" d="M40 34 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 z" fill="${LI}" stroke="${I2}" stroke-width="2.5"/><path class="g-sp g-sp2" d="M262 26 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 z" fill="${LI}" stroke="${I2}" stroke-width="2.5"/>`;
 if(k==="couples")b=lp({eyes:"happy",mouth:"smile",tilt:9},22,40,160)+lp({eyes:"happy",mouth:"smile",prop:"flower",tilt:-9},118,40,160)
  +`<path class="g-heart" d="M150 34 C150 22 132 18 128 32 C124 46 150 58 150 58 C150 58 176 46 172 32 C168 18 150 22 150 34 Z" fill="#E0463B" stroke="${I2}" stroke-width="3"/>`;
 if(k==="families")b=lp({eyes:"happy",mouth:"smile"},-4,30,160)+lp({eyes:"happy",mouth:"smile",prop:"bino"},144,30,160)+lp({eyes:"wide",mouth:"open"},96,98,104);
 if(k==="slow")b=lp({eyes:"happy",mouth:"smile",prop:"shades"},60,26,174)
  +`<g class="g-tea"><path d="M226 156 h40 v18 a14 14 0 0 1 -14 14 h-12 a14 14 0 0 1 -14 -14 z" fill="#fff" stroke="${I2}" stroke-width="3"/><path d="M266 162 q12 0 10 10 q-2 8 -10 6" fill="none" stroke="${I2}" stroke-width="3"/><path class="g-steam" d="M238 146 q-6 -10 0 -18 q6 -8 0 -18 M252 146 q-6 -10 0 -18 q6 -8 0 -18" fill="none" stroke="${I2}" stroke-width="2.5" stroke-linecap="round" opacity=".55"/></g>`;
 if(k==="solo")b=`<rect x="64" y="118" width="40" height="58" rx="12" fill="#2F4A2A" stroke="${I2}" stroke-width="3"/><rect x="70" y="140" width="28" height="16" rx="5" fill="#3E6137" stroke="${I2}" stroke-width="2"/>`+lp({eyes:"happy",mouth:"open",prop:"hat"},62,26,174)
  +`<path d="M120 160 L112 200 M180 160 L188 200" stroke="#2F4A2A" stroke-width="7" stroke-linecap="round"/><g class="g-pin"><path d="M248 60 c-14 0 -22 10 -22 22 c0 16 22 36 22 36 s22 -20 22 -36 c0 -12 -8 -22 -22 -22 z" fill="${LI}" stroke="${I2}" stroke-width="3"/><circle cx="248" cy="82" r="7" fill="${I2}"/></g>`;
 return `<svg class="lgrp" viewBox="0 0 300 200" role="img" aria-hidden="true">${b}</svg>`}
