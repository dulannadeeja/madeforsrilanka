import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { bookingFor } from "@/lib/booking/read";
import { checkoutHash, payHereAmount, payHereConfig } from "@/lib/booking/payhere";
import { formatMoney } from "@/lib/pricing";
import { AutoSubmit } from "@/components/booking/AutoSubmit";
import { SITE_URL } from "@/app/layout";

export const metadata: Metadata = { title: "Pay · MadeForSriLanka", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Hands the guest to PayHere's card page for the payment due. Card numbers never touch our site.
 * PayHere's payment message (notify_url) needs a public address: on locked test sites it can't get through,
 * so the guest returns to My booking and the payment shows as "being confirmed".
 */
export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, { t }] = await Promise.all([params, searchParams]);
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
  const [first, ...rest] = got.g.name.split(/\s+/), plan = got.b.plan as { title?: string };
  const fields = {
    merchant_id: c.merchantId, return_url: `${back}&paid=1`, cancel_url: `${back}&cancelled=1`, notify_url: `${base}/api/payhere/notify`,
    order_id: orderId, items: `${plan.title ?? "Booking"} (${ref})`.slice(0, 100), currency, amount,
    first_name: first || got.g.name, last_name: rest.join(" ") || "-", email: got.g.email ?? "", phone: got.g.whatsapp ?? "",
    address: "Not given", city: "Not given", country: got.g.country ?? "Not given",
    hash: checkoutHash(c, orderId, amount, currency),
  };
  return (
    <div className="mx-auto grid max-w-[520px] gap-4 px-4 py-14 text-center">
      <h1 className="text-[clamp(28px,4vw,40px)] font-medium tracking-tight">Opening the secure card page…</h1>
      <p>Pay {formatMoney(pay.amountUsd)} for booking <b>{ref}</b> on PayHere{c.live ? "" : " (test mode: no real money)"}.</p>
      <AutoSubmit action={c.checkoutUrl} fields={fields} label={`Pay ${formatMoney(pay.amountUsd)} by card`} />
      <p className="text-small text-mute">Card details go straight to PayHere. We never see your card number.</p>
    </div>
  );
}
