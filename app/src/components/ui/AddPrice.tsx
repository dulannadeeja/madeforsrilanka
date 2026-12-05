"use client";
import { useTranslations } from "next-intl";
import { useMoney } from "@/lib/pricing/useMoney";

/** An add-on's price: "+USD 25", or "Free with your guide" when it costs nothing on a trip (a walk or a view; Dulan, 2026-12-05). */
export function AddPrice({ usd }: { usd: number }) {
  const formatMoney = useMoney(), t = useTranslations("UI");
  return <b className="tabular-nums">{usd ? `+${formatMoney(usd)}` : t("freeWithGuide")}</b>;
}
