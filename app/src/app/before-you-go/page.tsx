import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Before you go · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Before you go" line="Travel guides, the FAQ and safety." />;
}
