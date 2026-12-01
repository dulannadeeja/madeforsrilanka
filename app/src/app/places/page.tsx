import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Places · MadeForSriLanka", robots: { index: false } };
export default function Page() {
  return <ComingSoon title="Places" line="The main stops and famous sights, with the trips that visit them." />;
}
