import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { lkDate } from "@/lib/booking/quote";
import { bookingOpen } from "@/lib/booking/open";
import { payHereConfig } from "@/lib/booking/payhere";
import { getCatalog } from "@/lib/data/catalog";
import { get } from "@/lib/pricing";
import { BasketCheckout } from "@/components/basket/BasketCheckout";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Basket.Checkout");
  return { title: t("metaTitle"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

/** Basket checkout (decisions.md 2026-12-03, step 2 of 3; mockup cCheckout): the whole basket as one booking and one payment. */
export default async function Page() {
  const { settings } = await getCatalog();
  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-24 pt-4">
      <BasketCheckout open={bookingOpen()} card={!!payHereConfig()} dep={get(settings, "booking.deposit_percent")} minArrival={lkDate(14)} minDay={lkDate(1)} />
    </div>
  );
}
