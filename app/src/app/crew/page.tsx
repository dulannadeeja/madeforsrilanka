import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Our crew · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Our crew" line="The people who plan, drive and answer." />;
}
