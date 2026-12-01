import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Things to do · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Things to do" line="Day trips and activities, from your hotel or added to your trip." />;
}
