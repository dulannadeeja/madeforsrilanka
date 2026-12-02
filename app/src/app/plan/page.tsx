import type { Metadata } from "next";
import { getPlannerData } from "@/lib/data/planner";
import { Planner } from "@/components/planner/Planner";

export const revalidate = 300;
export const metadata: Metadata = { title: "Plan my Sri Lanka trip with Kotiya · MadeForSriLanka",
  description: "A few quick taps and Kotiya builds your private Sri Lanka trip, with every price. No sign-up." };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Plan my trip with Kotiya (step 5 part 5). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [data, sp] = await Promise.all([getPlannerData(), searchParams]);
  return <div className="bg-card"><Planner data={data} preset={{ who: one(sp.who), feel: one(sp.feel), trip: one(sp.trip), want: one(sp.want) }} /></div>;
}
