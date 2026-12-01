import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Safety · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Safety" line="How we keep you safe on the road." />;
}
