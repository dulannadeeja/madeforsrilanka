import type { Metadata } from "next";
import { Showcase } from "./Showcase";

export const metadata: Metadata = { title: "Components · MadeForSriLanka", robots: { index: false, follow: false } };

/** Building blocks (step 4), for checking looks and behaviour. Not linked from the site. */
export default function ComponentsPage() {
  return (
    <main>
      <div className="mx-auto max-w-[1280px] px-4"><h1 className="text-[clamp(32px,5vw,52px)] font-medium tracking-[-0.03em]">Components</h1><p className="text-mute">Sample content. Not a public page.</p></div>
      <Showcase />
    </main>
  );
}
