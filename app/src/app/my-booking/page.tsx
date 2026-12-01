import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "My booking · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="My booking" line="See and change your booked trip." />;
}
