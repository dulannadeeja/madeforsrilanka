"use client";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useBasket } from "@/lib/basket/useBasket";
import { basketCount, type BasketItem } from "@/lib/basket/types";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";

/** Header bag with the number of things in the basket (mockup .cartb). Hidden while the basket is empty. */
export function BasketLink() {
  const t = useTranslations("Basket"), n = basketCount(useBasket().basket);
  if (!n) return null;
  return (
    <Link href="/basket" aria-label={t("link", { n })} className="relative grid size-11 shrink-0 place-items-center rounded-full bg-card text-ink shadow-[0_0_0_1px_var(--color-line)]">
      <Icon name="bag" size={22} />
      <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-ink px-1.5 text-center text-[14px] font-bold leading-5 text-lime tabular-nums">{n}</span>
    </Link>
  );
}

const big = "inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full px-6 text-[17px] font-medium";

/** "Add to basket" for a thing to do; "In basket ✓ · View" once it is in. */
export function AddThingButton({ item }: { item: BasketItem }) {
  const B = useBasket(), tr = useTranslations("Basket");
  if (B.has(item.id)) return <Link href="/basket" className={`${big} bg-ink text-white`}>{tr("inBasket")}</Link>;
  return <button type="button" onClick={() => B.add(item)} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}><Icon name="bag" size={20} />{tr("add")}</button>;
}

/**
 * "Add to basket" for a round trip with the visitor's choices. The basket holds one round trip:
 * adding a different one first asks "Replace …?" (mockup data-cartrip).
 */
export function AddTripButton({ slug, name, query }: { slug: string; name: string; query: string }) {
  const B = useBasket(), t = B.basket.trip, [ask, setAsk] = useState(false), tr = useTranslations("Basket");
  if (t?.slug === slug && t.query === query) return <Link href="/basket" className={`${big} bg-ink text-white`}>{tr("inBasket")}</Link>;
  const put = () => { B.setTrip({ slug, query, name }); setAsk(false); }, old = t?.name ?? tr("theTrip");
  return <>
    <button type="button" onClick={() => (t && t.slug !== slug ? setAsk(true) : put())} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}><Icon name="bag" size={20} />{t?.slug === slug ? tr("update") : tr("add")}</button>
    <Sheet open={ask} onClose={() => setAsk(false)} title={tr("replaceTitle", { name: old })}>
      <p>{tr("holdsOne", { name: t?.name ?? tr("anotherTrip") })}</p>
      <div className="mt-4 grid gap-2">
        <button type="button" onClick={put} className={`${big} bg-ink text-white`}>{tr("replaceWith", { name })}</button>
        <button type="button" onClick={() => setAsk(false)} className={`${big} shadow-[inset_0_0_0_1.5px_var(--color-ink)]`}>{t?.name ? tr("keep", { name: t.name }) : tr("keepIt")}</button>
      </div>
      <p className="mt-3 text-small text-mute">{tr("tip")}</p>
    </Sheet>
  </>;
}
