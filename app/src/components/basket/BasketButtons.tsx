"use client";
import { useState } from "react";
import Link from "next/link";
import { useBasket } from "@/lib/basket/useBasket";
import { basketCount, type BasketItem } from "@/lib/basket/types";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";

/** Header bag with the number of things in the basket (mockup .cartb). Hidden while the basket is empty. */
export function BasketLink() {
  const n = basketCount(useBasket().basket);
  if (!n) return null;
  return (
    <Link href="/basket" aria-label={`Basket, ${n} ${n === 1 ? "item" : "items"}`} className="relative grid size-11 shrink-0 place-items-center rounded-full bg-card text-ink shadow-[0_0_0_1px_var(--color-line)]">
      <Icon name="bag" size={22} />
      <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-ink px-1.5 text-center text-[14px] font-bold leading-5 text-lime tabular-nums">{n}</span>
    </Link>
  );
}

const big = "inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full px-6 text-[17px] font-medium";

/** "Add to basket" for a thing to do; "In basket ✓ · View" once it is in. */
export function AddThingButton({ item }: { item: BasketItem }) {
  const B = useBasket();
  if (B.has(item.id)) return <Link href="/basket" className={`${big} bg-ink text-white`}>In basket ✓ · View</Link>;
  return <button type="button" onClick={() => B.add(item)} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}><Icon name="bag" size={20} />Add to basket</button>;
}

/**
 * "Add to basket" for a round trip with the visitor's choices. The basket holds one round trip:
 * adding a different one first asks "Replace …?" (mockup data-cartrip).
 */
export function AddTripButton({ slug, name, query }: { slug: string; name: string; query: string }) {
  const B = useBasket(), t = B.basket.trip, [ask, setAsk] = useState(false);
  if (t?.slug === slug && t.query === query) return <Link href="/basket" className={`${big} bg-ink text-white`}>In basket ✓ · View</Link>;
  const put = () => { B.setTrip({ slug, query, name }); setAsk(false); }, old = t?.name ?? "the trip in your basket";
  return <>
    <button type="button" onClick={() => (t && t.slug !== slug ? setAsk(true) : put())} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}><Icon name="bag" size={20} />{t?.slug === slug ? "Update basket" : "Add to basket"}</button>
    <Sheet open={ask} onClose={() => setAsk(false)} title={`Replace ${old}?`}>
      <p>Your basket holds one round trip. {t?.name ?? "Another trip"} is in it now.</p>
      <div className="mt-4 grid gap-2">
        <button type="button" onClick={put} className={`${big} bg-ink text-white`}>Replace with {name}</button>
        <button type="button" onClick={() => setAsk(false)} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}>Keep {t?.name ?? "it"}</button>
      </div>
      <p className="mt-3 text-small text-mute">Tip: &ldquo;Send me this plan&rdquo; keeps both trips to compare.</p>
    </Sheet>
  </>;
}
