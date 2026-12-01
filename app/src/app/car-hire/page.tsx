import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Hire a car and driver-guide by the day · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Hire a car and driver-guide by the day" line="Your own route, with a car and a driver-guide." />;
}
