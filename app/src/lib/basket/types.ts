/** The basket, as kept in this browser (decisions.md 2026-11-29: "Basket", bag icon). Prices are never kept here: the server works them out. */
export type BasketTrip = { slug: string; query: string; /** shown in "Replace …?"; never used for prices */ name?: string };
export type BasketItem = { id: string; kind: "day" | "extra"; opt: number; date?: string | null; ppl?: number; zone?: string | null };
export type Basket = { trip: BasketTrip | null; items: BasketItem[] };

export const EMPTY: Basket = { trip: null, items: [] };
export const BASKET_KEY = "mfsl-basket";

/** Read a basket from untrusted JSON: anything odd is dropped. */
export function parseBasket(raw: unknown): Basket {
  if (!raw || typeof raw !== "object") return EMPTY;
  const r = raw as Record<string, unknown>, tr = r.trip as Record<string, unknown> | null;
  const trip = tr && typeof tr.slug === "string" && typeof tr.query === "string" && /^[a-z0-9-]{1,60}$/.test(tr.slug) && tr.query.length < 2000 ? { slug: tr.slug, query: tr.query, ...(typeof tr.name === "string" && tr.name.length <= 80 ? { name: tr.name } : {}) } : null;
  const items: BasketItem[] = [];
  for (const x of Array.isArray(r.items) ? r.items.slice(0, 20) : []) {
    if (!x || typeof x !== "object") continue;
    const i = x as Record<string, unknown>;
    if (typeof i.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(i.id) || (i.kind !== "day" && i.kind !== "extra")) continue;
    if (items.some((y) => y.id === i.id)) continue;
    const opt = Number.isInteger(i.opt) && (i.opt as number) >= 0 && (i.opt as number) < 10 ? (i.opt as number) : 0;
    if (i.kind === "extra") { items.push({ id: i.id, kind: "extra", opt }); continue; }
    const ppl = Number.isInteger(i.ppl) ? Math.min(12, Math.max(1, i.ppl as number)) : 2;
    const date = typeof i.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(i.date) ? i.date : null;
    const zone = typeof i.zone === "string" && i.zone.length < 60 ? i.zone : null;
    items.push({ id: i.id, kind: "day", opt, ppl, date, zone });
  }
  return { trip, items };
}

export const basketCount = (b: Basket) => (b.trip ? 1 : 0) + b.items.length;
