import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Plan my trip with Kotiya · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Plan my trip with Kotiya" line="A few quick questions, about two minutes. Then your trip and price." />;
}
