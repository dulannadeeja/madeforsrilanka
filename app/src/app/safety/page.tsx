import type { Metadata } from "next";
import { AskButton } from "@/components/site/AskButton";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Safety and what if · MadeForSriLanka", description: "Our safety rules for every private trip in Sri Lanka: cars, driving hours, children, sites, what we do if something goes wrong, and help 24/7." };

/** Safety and what if (mockup safety(); driving rule decisions.md 2026-12-01). No licence or insurance numbers until the owner confirms them. */
export default function Page() {
    const groups: [string, string[]][] = [
    ["Your car and driver-guide", ["Well-kept cars, checked in person by our crew", "Every car is insured. We check the papers of each partner car",
      "A day with your driver-guide is up to 10 hours, with about 6 hours of driving at most", "No driving after 8 pm, except to the airport. No driving in the mountains at night", "Your driver-guide sleeps in a proper room"]],
    ["Children", ["Child seats on request. Tell us the ages when you book", "First aid kit on request", "Easy days and kid-safe activities on family trips"]],
    ["At the sites", ["Licensed local site guides at Sigiriya, Dambulla, the Temple of the Tooth, Polonnaruwa and Galle Fort", "Swim only where your driver-guide knows it is safe", "No swimming at waterfalls in the rainy season"]],
    ["If something goes wrong", ["Help on WhatsApp, 24/7, during your trip", "Car breakdown: a backup car the same day", "Written plans for an accident, sickness, bad weather, a closed road, a lost passport or theft",
      "The plans are saved on your trip page, and work without signal", "If your driver-guide must change the plan for safety, they do it at once and tell you"]],
    ["Travelling alone", ["You see your driver-guide's name and photo before your trip", "Share your trip page link with family, so they can follow your plan", "Help on WhatsApp, 24/7, during your trip", "Ask us anything before you book. A real person answers"]],
    ["Your part", ["Travel insurance is needed for every guest", "Tell us about health, mobility and food needs when you book"]],
  ];
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Safety and what if</h1>
      <p className="mt-2 text-lead text-mute">Our rules for every trip. Short and plain.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {groups.map(([h, items]) => (
          <section key={h} className="rounded-[24px] bg-card p-5">
            <h2 className="text-[22px] font-medium tracking-tight">{h}</h2>
            <ul className="mt-3 grid gap-2">{items.map((i) => <li key={i} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{i}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className="mt-6 text-small text-mute">Our licence and insurance details show here once they are confirmed.</p>
      <div className="mt-6 flex flex-wrap gap-3"><AskButton>Ask us a safety question</AskButton><ButtonLink href="/trips" variant="outline" large chevron>See ready trips</ButtonLink></div>
    </div>
  );
}
