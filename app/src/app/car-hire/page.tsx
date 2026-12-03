import type { Metadata } from "next";
import { getHireData } from "@/lib/data/fleet";
import { get } from "@/lib/pricing";
import { HirePlanner } from "@/components/hire/HirePlanner";
import { Icon } from "@/components/ui/Icon";
import { Money } from "@/components/ui/Money";

export const revalidate = 300;
export const metadata: Metadata = { title: "Private driver in Sri Lanka by the day: car + driver-guide · MadeForSriLanka",
  description: "Hire a private car and driver-guide in Sri Lanka by the day. Your route, your own hotels, clear price per day with km, tolls and the driver's stay included." };

/** Hire a car and driver-guide by the day (step 5 part 4). */
export default async function Page() {
  const data = await getHireData(), from = Math.min(...data.vehicles.map((v) => v.dayRateUsd));
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Hire a car and driver-guide by the day</h1>
      <p className="mt-2 max-w-[60ch] text-lead text-mute">Your route, your own hotels. One driver-guide who drives and shows you the island.</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-small">
        <li className="flex items-center gap-1.5"><Icon name="car" size={16} />From <Money usd={from} /> a day</li>
        <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />{get(data.settings, "hire.km_included_per_day")} km a day included</li>
        <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />Tolls included</li>
        <li className="flex items-center gap-1.5"><Icon name="pin" size={16} />Book your own hotels</li>
      </ul>
      <div className="mt-6"><HirePlanner data={data} /></div>
    </div>
  );
}
