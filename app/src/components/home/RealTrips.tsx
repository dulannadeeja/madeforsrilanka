"use client";
import Image from "next/image";
import { useState } from "react";

const PHOTOS: [string, string, string][] = [
  ["yala-main", "wild", "Leopard at Yala"], ["mirissa-main", "beach", "Mirissa bay"], ["hero_tea_estate", "tea", "Tea pickers above Ella"],
  ["kandy-main", "culture", "Kandy lake at dusk"], ["suv", "adv", "Back roads by 4×4"], ["galle-main", "culture", "Galle Fort walls"],
  ["ella-main", "tea", "The blue train"], ["beach-sunset", "beach", "South coast sunset"], ["sigiriya-main", "culture", "Sigiriya at sunrise"],
];
const F = [["all", "All"], ["wild", "Wildlife"], ["beach", "Beach"], ["tea", "Tea hills"], ["culture", "Culture"], ["adv", "Adventure"]];
/** Real trips: placeholder photos until guests share theirs (with permission). */
export function RealTrips() {
  const [f, setF] = useState("all");
  const L = PHOTOS.filter((p) => f === "all" || p[1] === f);
  return (
    <div>
      <div role="group" aria-label="Show" className="flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
        {F.map(([k, l]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)} className={`min-h-[44px] shrink-0 rounded-full px-4 font-medium ${f === k ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{l}</button>)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {L.map(([img, , cap]) => <figure key={img} className="relative aspect-square overflow-hidden rounded-[20px]"><Image src={`/img/${img}.jpg`} alt={cap} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" /><figcaption className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{cap}</figcaption></figure>)}
      </div>
      <p className="mt-3 text-small text-mute">Placeholder photos and captions. Real guest photos go here, shared with each guest&apos;s permission.</p>
    </div>
  );
}
