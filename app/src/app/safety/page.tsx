import type { Metadata } from "next";
import { AskButton } from "@/components/site/AskButton";
import { ButtonLink } from "@/components/ui/Button";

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
      <div className="mt-5 grid gap-2.5 md:grid-cols-2 md:gap-4">
        {groups.map(([h, items]) => (
          <section key={h} className="rounded-[20px] bg-card px-4 py-3.5 md:rounded-[24px] md:p-5">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] md:text-[20px] md:font-medium">{h}</h2>
            <ul className="mt-2 grid list-disc gap-1 pl-5 text-[14.5px] leading-snug md:text-base">{items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-small text-mute">Our licence and insurance details show here once they are confirmed.</p>
      <div className="mt-4 flex flex-wrap gap-3"><AskButton variant="ink">Ask us a safety question</AskButton><ButtonLink href="/trips" variant="outline" large chevron>See ready trips</ButtonLink></div>
    </div>
  );
}
