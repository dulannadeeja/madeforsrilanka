"use client";
import Link from "next/link";
import { useBasket } from "@/lib/basket/useBasket";
import { basketCount, type BasketItem } from "@/lib/basket/types";
import { Icon } from "@/components/ui/Icon";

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

/** "Add to basket" for a round trip with the visitor's choices (the basket holds one round trip). */
export function AddTripButton({ slug, query }: { slug: string; query: string }) {
  const B = useBasket(), t = B.basket.trip;
  if (t?.slug === slug && t.query === query) return <Link href="/basket" className={`${big} bg-ink text-white`}>In basket ✓ · View</Link>;
  return <button type="button" onClick={() => B.setTrip({ slug, query })} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}><Icon name="bag" size={20} />{t?.slug === slug ? "Update basket" : "Add to basket"}</button>;
}
