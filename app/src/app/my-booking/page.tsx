import type { Metadata } from "next";
import Link from "next/link";
import { OpenBookingForm } from "@/components/booking/MyBookingForms";

export const metadata: Metadata = { title: "My booking · MadeForSriLanka", robots: { index: false } };

/** My booking: open a booking with its code and the WhatsApp number or email used to book. */
export default function Page() {
  return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-8">
      <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">My booking</h1>
      <p className="mt-2 text-lead text-mute">Open your booking with the code from your confirmation.</p>
      <div className="mt-6 rounded-[24px] bg-card p-5"><OpenBookingForm /></div>
      <p className="mt-4 text-mute">No booking yet? <Link href="/trips" className="tap underline">See ready trips</Link></p>
    </div>
  );
}
