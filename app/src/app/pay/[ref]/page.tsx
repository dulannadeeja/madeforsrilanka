import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getRender } from "@/i18n/say-server";
import { P, type Text } from "@/i18n/phrase";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { bookingFor } from "@/lib/booking/read";
import { checkoutHash, payHereAmount, payHereConfig } from "@/lib/booking/payhere";
import { formatMoney } from "@/lib/pricing";
import { AutoSubmit } from "@/components/booking/AutoSubmit";
import { SITE_URL } from "@/app/layout";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pay");
  return { title: t("metaTitle"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

/**
 * Hands the guest to PayHere's card page for the payment due. Card numbers never touch our site.
 * PayHere's payment message (notify_url) needs a public address: on locked test sites it can't get through,
 * so the guest returns to My booking and the payment shows as "being confirmed".
 */
export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, { t }, tp] = await Promise.all([params, searchParams, getTranslations("Pay")]);
  const got = await bookingFor(ref, t), c = payHereConfig();
  if (!got || !c) redirect(got ? `/my-booking/${ref}?t=${t}` : "/my-booking");
  const pay = got.pays.find((p) => p.method === "payhere" && p.status === "pending");
  if (!pay) redirect(`/my-booking/${ref}?t=${t}`);
  const h = await headers(), host = h.get("x-forwarded-host") ?? h.get("host");
  // PayHere only trusts the domain it was set up for (www.madeforsrilanka.com). On the live site, other addresses
  // (e.g. madeforsrilanka.vercel.app) are sent there first, or PayHere answers "Unauthorized payment request".
  if (process.env.VERCEL_ENV === "production" && host !== new URL(SITE_URL).host) redirect(`${SITE_URL}/pay/${ref}?t=${t}`);
  const base = `${h.get("x-forwarded-proto") ?? "https"}://${host}`;
  const back = `${base}/my-booking/${ref}?t=${t}`, orderId = `${ref}-${pay.id}`, amount = payHereAmount(pay.amountUsd), currency = "USD";
  const [first, ...rest] = got.g.name.split(/\s+/), plan = got.b.plan as { title?: Text }, r = await getRender();
  const fields = {
    merchant_id: c.merchantId, return_url: `${back}&paid=1`, cancel_url: `${back}&cancelled=1`, notify_url: `${base}/api/payhere/notify`,
    order_id: orderId, items: `${r(plan.title ?? P("Quote.booking"))} (${ref})`.slice(0, 100), currency, amount,
    first_name: first || got.g.name, last_name: rest.join(" ") || "-", email: got.g.email ?? "", phone: got.g.whatsapp ?? "",
    address: "Not given", city: "Not given", country: got.g.country ?? "Not given", // i18n-ignore: sent to PayHere, not shown
    hash: checkoutHash(c, orderId, amount, currency),
  };
  return (
    <div className="mx-auto grid max-w-[520px] gap-4 px-4 py-14 text-center">
      <h1 className="text-[clamp(28px,4vw,40px)] font-medium tracking-tight">{tp("opening")}</h1>
      <p>{tp.rich("line", { money: formatMoney(pay.amountUsd), ref, test: c.live ? "no" : "yes", b: (x) => <b>{x}</b> })}</p>
      <AutoSubmit action={c.checkoutUrl} fields={fields} label={tp("button", { money: formatMoney(pay.amountUsd) })} />
      <p className="text-small text-mute">{tp("note")}</p>
    </div>
  );
}
