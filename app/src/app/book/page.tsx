import type { Metadata } from "next";
import { getCatalog } from "@/lib/data/catalog";
import { get } from "@/lib/pricing";
import { ComingSoon } from "@/components/site/ComingSoon";

export const revalidate = 300;
export const metadata: Metadata = { title: "Book · MadeForSriLanka", robots: { index: false } };

/** Temporary booking page; booking comes in step 6. */
export default async function Page() {
  const { settings } = await getCatalog();
  return <ComingSoon title="Book your trip" line={`Pay a ${get(settings, "booking.deposit_percent")}% deposit online. The rest when you arrive.`} />;
}
