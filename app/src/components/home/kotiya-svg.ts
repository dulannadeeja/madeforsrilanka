/**
 * Kotiya, our leopard guide, drawn as SVG markup: the same parts as the mockup's leo() (website/fresh-short.html).
 * Colours: body from DESIGN.md section 4, props only from section 5 (Dulan, 2026-12-06: 5 props at most on the home stage).
 * Fixed markup with no visitor text in it, so it is safe to put in the page as HTML.
 */
const INK = "#14140F", OCH = "#E3A13B", CRE = "#F8E7C6", LIME = "#BEFF50", FOR = "#2F4A2A";

export type Eyes = "open" | "happy" | "sleepy" | "look" | "wide";
export type Mouth = "smile" | "open" | "flat";
/** Props (section 5) and two paws (body colours, not props). */
export type Prop = "bino" | "shades" | "flower" | "hat" | "food" | "think" | "wave";
export type Pose = { eyes: Eyes; mouth: Mouth; tilt: number; prop?: Prop; low?: Prop };

const rosette = (x: number, y: number, r: number) => {
  const a0 = (x * 37 + y * 13) % 90;
  return ([[0, 0.56], [92, 0.44], [178, 0.52], [268, 0.38]] as const).map(([d, s]) => {
    const a = ((a0 + d) * Math.PI) / 180, cx = (x + Math.cos(a) * r).toFixed(2), cy = (y + Math.sin(a) * r).toFixed(2);
    return `<ellipse cx="${cx}" cy="${cy}" rx="${(r * s).toFixed(2)}" ry="${(r * 0.3).toFixed(2)}" fill="${INK}" transform="rotate(${(a0 + d + 90).toFixed(1)} ${cx} ${cy})"/>`;
  }).join("");
};

function eyes(t: Eyes) {
  const E = [[78, 86], [122, 86]];
  if (t === "happy") return E.map((e) => `<path d="M${e[0] - 9} ${e[1] + 3} q9 -11 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join("");
  if (t === "sleepy") return E.map((e) => `<path d="M${e[0] - 9} ${e[1] + 2} q9 6 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join("");
  const dx = t === "look" ? 4 : 0, dy = t === "look" ? -3 : 0, b = t === "wide" ? 1.25 : 1;
  return E.map((e) => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${10 * b}" ry="${12 * b}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${e[0] + dx}" cy="${e[1] + 2 + dy}" r="${6 * b}" fill="${INK}"/><circle cx="${e[0] + dx + 2.5}" cy="${e[1] - 1 + dy}" r="2" fill="#fff"/>`).join("");
}

function mouth(t: Mouth) {
  if (t === "open") return `<path d="M90 113 q10 16 20 0 z" fill="${INK}"/><path d="M95 119 q5 4 10 0" fill="none" stroke="#E46F5E" stroke-width="3" stroke-linecap="round"/>`;
  if (t === "flat") return `<path d="M93 116 h14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  return `<path d="M88 112 q6 7 12 0 q6 7 12 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const PROP: Record<Prop, string> = {
  think: `<ellipse cx="128" cy="136" rx="12" ry="9" fill="${OCH}" stroke="${INK}" stroke-width="3"/>`,
  wave: `<g class="kt-wave"><path d="M72 146 Q46 134 40 104" fill="none" stroke="${OCH}" stroke-width="18" stroke-linecap="round"/><ellipse cx="40" cy="98" rx="12" ry="14" fill="${OCH}" stroke="${INK}" stroke-width="3"/><ellipse cx="40" cy="101" rx="5" ry="6" fill="${CRE}"/></g>`,
  bino: `<rect x="80" y="150" width="17" height="22" rx="7" fill="${INK}"/><rect x="103" y="150" width="17" height="22" rx="7" fill="${INK}"/><rect x="95" y="156" width="10" height="7" fill="${INK}"/><circle cx="88.5" cy="168" r="4" fill="#6D8BA6"/><circle cx="111.5" cy="168" r="4" fill="#6D8BA6"/>`,
  shades: `<rect x="62" y="76" width="32" height="20" rx="9" fill="${INK}"/><rect x="106" y="76" width="32" height="20" rx="9" fill="${INK}"/><path d="M94 84 h12" stroke="${INK}" stroke-width="4"/><path d="M68 80 l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  flower: `<g transform="translate(146 52)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="6.5" ry="10" fill="#fff" stroke="${INK}" stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#F5C842"/></g>`,
  hat: `<path d="M46 52 q54 -14 108 0 l-6 6 q-48 -10 -96 0 z" fill="${FOR}"/><path d="M62 50 q4 -32 38 -32 q34 0 38 32 z" fill="${FOR}"/><path d="M63 44 q37 -8 74 0" stroke="${LIME}" stroke-width="5" fill="none"/>`,
  food: `<ellipse cx="100" cy="172" rx="40" ry="11" fill="#4E8A3A"/><path d="M62 172 h76" stroke="#2F5E25" stroke-width="2"/><ellipse cx="100" cy="166" rx="22" ry="10" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="122" cy="168" r="6" fill="#C9662B"/><circle cx="79" cy="169" r="5" fill="#E8B23E"/><ellipse cx="72" cy="166" rx="9" ry="6" fill="${OCH}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="128" cy="166" rx="9" ry="6" fill="${OCH}" stroke="${INK}" stroke-width="2.5"/>`,
};
const ON_HEAD: Prop[] = ["shades", "flower", "hat"];
const SPARK = `<path d="M34 40 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 z" fill="${LIME}" stroke="${INK}" stroke-width="2"/><path d="M160 26 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 z" fill="${LIME}" stroke="${INK}" stroke-width="2"/>`;

// Lively Kotiya (Dulan, 2026-12-09): where a new prop sits (for its sparkles), and the 4 lime sparkles that fade out around it.
const AT: Record<Prop, [number, number]> = { think: [128, 136], wave: [40, 100], bino: [100, 160], shades: [100, 86], flower: [146, 52], hat: [100, 34], food: [100, 170] };
const sparks = (k: Prop) => ([[-30, -18], [30, -22], [-26, 20], [32, 18]] as const).map(([dx, dy], i) =>
  `<g transform="translate(${AT[k][0] + dx / 2.5} ${AT[k][1] + dy / 2.5})"><path class="kt-spk" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${i * 40}ms" d="M0 -6 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z" fill="${LIME}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`).join("");
// The mouth has a second shape for talking: the two swap every ~140 ms with CSS only (no re-render).
const talkAlt = (t: Mouth): Mouth => (t === "open" ? "smile" : "open");

/** The whole Kotiya (200×200), or only the head (`head`). Wide eyes add 2 lime sparkles. Decorative: the caller labels it. */
export function kotiyaSvg(p: Pose, head = false, pop = false) {
  const up = !!p.prop && ON_HEAD.includes(p.prop);
  const prop = (k: Prop) => `<g class="kt-prop${pop && k === p.prop ? " kt-pop" : ""}">${PROP[k]}</g>${pop && k === p.prop ? sparks(k) : ""}`;
  return `<svg viewBox="${head ? "24 16 152 152" : "0 0 200 200"}" aria-hidden="true" focusable="false">
<path d="M58 196 C54 150 70 128 100 128 C130 128 146 150 142 196 Z" fill="${OCH}"/>
<path d="M80 196 C80 164 88 148 100 148 C112 148 120 164 120 196 Z" fill="${CRE}"/>
<g class="kt-tail"><path d="M140 186 C172 186 182 160 168 140 C160 128 150 136 158 146 C166 158 156 172 140 170" fill="${OCH}"/>${rosette(162, 150, 3.5)}</g>
${rosette(66, 170, 5) + rosette(134, 166, 5) + rosette(70, 148, 4)}
<ellipse cx="80" cy="192" rx="13" ry="8" fill="${OCH}" stroke="${INK}" stroke-width="3"/><ellipse cx="120" cy="192" rx="13" ry="8" fill="${OCH}" stroke="${INK}" stroke-width="3"/>
<path d="M70 132 Q100 146 130 132 L120 156 Q100 150 80 156 Z" fill="${LIME}"/><path d="M100 146 l-10 22 l18 -6 z" fill="${LIME}"/>
<g class="kt-head"><g transform="rotate(${p.tilt} 100 100)"><g class="kt-turn">
<circle cx="58" cy="50" r="17" fill="${OCH}"/><circle cx="142" cy="50" r="17" fill="${OCH}"/><circle cx="58" cy="52" r="8" fill="${INK}"/><circle cx="142" cy="52" r="8" fill="${INK}"/>
<path d="M100 34 C140 34 160 58 160 88 C160 120 134 138 100 138 C66 138 40 120 40 88 C40 58 60 34 100 34 Z" fill="${OCH}"/>
<ellipse cx="100" cy="112" rx="30" ry="21" fill="${CRE}"/>
${rosette(84, 52, 4.5) + rosette(112, 50, 4.5) + rosette(100, 64, 3.5) + rosette(56, 96, 4) + rosette(144, 96, 4) + rosette(62, 72, 3.5) + rosette(140, 72, 3.5)}
<g class="kt-eyes"><g class="kt-gaze">${eyes(p.eyes)}</g></g>
<path d="M93 101 h14 q-7 9 -7 9 q0 0 -7 -9 z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<g class="kt-mouth">${mouth(p.mouth)}</g><g class="kt-mouth-alt">${mouth(talkAlt(p.mouth))}</g>
<path d="M70 110 l-16 -3 M70 116 l-16 2 M130 110 l16 -3 M130 116 l16 2" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
${p.eyes === "wide" ? SPARK : ""}${p.eyes === "sleepy" ? `<text x="150" y="40" font-weight="600" font-size="18" fill="${INK}">z</text><text x="164" y="26" font-weight="600" font-size="13" fill="${INK}">z</text>` : ""}
${up ? prop(p.prop!) : ""}</g></g></g>${!up && p.prop ? prop(p.prop) : ""}${p.low ? PROP[p.low] : ""}${!head && p.low !== "wave" && p.prop !== "wave" ? `<g class="kt-hi">${PROP.wave}</g>` : ""}</svg>`;
}
