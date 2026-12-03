import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { OpenBookingForm } from "@/components/booking/MyBookingForms";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "My booking · MadeForSriLanka", robots: { index: false } };

/** My booking: open a booking with its code and the WhatsApp number or email used to book. */
export default function Page() {
  return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-8">
      <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">My booking</h1>
      <p className="mt-2 text-lead text-mute">Open your booking with the code from your confirmation.</p>
      <div className="mt-6 rounded-[24px] bg-card p-5"><OpenBookingForm /></div>
      <p className="mt-4 text-mute">No booking yet? <Link href="/trips" className="tap underline">See ready trips</Link></p>

      {/* decisions.md 2026-11-29: below the form, an example of the trip page a guest sees during the trip, labelled "Example".
          A picture of what is coming. The real trip page (/my-booking/<code>/trip) opens from a booking; the Visited ticks and counter shown here come with the driver app. */}
      <section aria-label="Example of your trip page" className="mt-8">
        <p className="flex items-center gap-2.5 text-[14px] text-mute"><span className="rounded-full bg-ink px-2.5 py-1 font-semibold text-white">Example</span>This is how your trip page looks during your trip.</p>
        <p className="mt-6 text-[14.5px] text-mute">Example · Day 4 · 9 of 23 places visited</p>
        <h2 className="mt-1 text-[clamp(30px,4vw,40px)] font-medium leading-[1.05] tracking-[-0.03em]">Today: the<br />tea hill train</h2>
        <ol className="mt-4 grid rounded-[22px] bg-card px-4 py-2">
          {[["Breakfast with a hill view", "Visited 7:15 am", true], ["Kandy station, train 8:47 am", "Seats booked for you · your driver-guide takes the bags ahead", false], ["Meet your driver-guide at Ella station", "About 3:30 pm · tonight's hotel in Ella", false]].map(([t, s, done], i) => (
            <li key={String(t)} className="flex gap-3 border-b border-line py-3 last:border-0">
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[14px] ${done ? "bg-lime" : "shadow-[inset_0_0_0_1.5px_var(--color-sand)]"}`}>{done ? <Icon name="tick" size={14} /> : i + 1}</span>
              <span className="grid"><b className="font-medium">{t}</b><small className="text-[14px] text-mute">{s}</small></span>
            </li>))}
        </ol>
        <div className="mt-2.5 flex items-center gap-3 rounded-[22px] bg-card p-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tint text-[14px] text-mute">Photo</span>
          <span className="grid flex-1"><b className="font-medium">Your driver-guide</b><small className="text-[14px] text-mute">English · German</small></span>
          <span className="rounded-full bg-ink px-4 py-2.5 text-[15px] font-medium text-white">Message</span>
        </div>
        <div className="mt-2.5 flex gap-2.5"><span className="rounded-full bg-lime px-4 py-2.5 font-medium">Change my plan</span><span className="rounded-full px-4 py-2.5 font-medium text-clay shadow-[inset_0_0_0_1.5px_var(--color-clay)]">Help</span></div>
        <div className="mt-2.5 rounded-[22px] bg-card p-3">
          <div className="flex items-end gap-2.5"><span className="w-14 shrink-0 rounded-[14px] bg-page p-1"><Image src="/img/kotiya-head.svg" alt="" width={48} height={48} className="h-auto w-full" /></span>
            <p className="flex-1 rounded-[18px_18px_18px_6px] bg-page px-3.5 py-3 text-[15px]"><b className="block font-medium">Tip from Kotiya</b>The train doors stay open. Hold your phone tight when you take photos of the tea hills.</p></div>
          <p className="mt-3 text-[14px] text-mute">How was today?</p>
          <div className="mt-1.5 flex gap-2">{["Great", "Okay", "Not good"].map((x) => <span key={x} className="rounded-full px-4 py-2.5 text-[15px] shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{x}</span>)}</div>
        </div>
      </section>
    </div>
  );
}
