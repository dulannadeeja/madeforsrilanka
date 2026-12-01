"use client";
import { useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/Chip";
import { Stepper } from "@/components/ui/Stepper";
import { Sheet } from "@/components/ui/Sheet";
import { JumpTabs } from "@/components/ui/JumpTabs";
import { FoldingDay } from "@/components/ui/FoldingDay";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { RouteMap, type RouteMapHandle } from "@/components/ui/RouteMap";
import { Icon } from "@/components/ui/Icon";

const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mt-12 mb-4 text-[28px] font-medium tracking-tight">{children}</h2>;

export function Showcase() {
  const [level, setLevel] = useState<"Simple" | "Boutique" | "Luxury">("Simple");
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [sheet, setSheet] = useState(false);
  const map = useRef<RouteMapHandle>(null);
  return (
    <>
      <JumpTabs tabs={[{ id: "buttons", label: "Buttons" }, { id: "choices", label: "Choices" }, { id: "days", label: "Days" }, { id: "photos", label: "Photos" }, { id: "map", label: "Map" }]} />
      <div className="mx-auto max-w-[1280px] px-4 pb-24">
        <H id="buttons">Buttons</H>
        <div className="flex flex-wrap gap-3">
          <Button chevron>Plan my trip</Button><Button variant="ink">Send me this plan</Button><Button variant="outline">Ask us on WhatsApp</Button>
          <Button large chevron>Book with a 30% deposit</Button><ButtonLink href="/" variant="outline" large>Back home</ButtonLink>
          <Button variant="outline" onClick={() => setSheet(true)}>Open a sheet</Button>
        </div>
        <H id="choices">Choices</H>
        <div className="grid max-w-md gap-4">
          <ChipGroup label="Hotels" value={level} onChange={setLevel} options={[{ value: "Simple", label: "Simple" }, { value: "Boutique", label: "Boutique" }, { value: "Luxury", label: "Luxury" }]} />
          <div className="rounded-[24px] bg-card px-4 py-2"><Stepper label="Adults" unit="adult" value={adults} min={1} max={10} onChange={setAdults} /><Stepper label="Children" hint="0–17" value={kids} max={8} onChange={setKids} /></div>
        </div>
        <H id="days">Folding days</H>
        <div className="rounded-[28px] bg-card px-5">
          <FoldingDay number={2} label="Day 1: Airport, Sigiriya" subtitle="Land, then drive to the rock country" effort="Easy" open>
            <p className="flex items-center gap-1.5 text-small text-mute"><Icon name="car" size={16} /> About 3 h by road · 154 km · you pass by Kurunegala, Dambulla</p>
            <p>🍽 Dinner on your own tonight</p>
          </FoldingDay>
          <FoldingDay label="Day 2: Sigiriya" subtitle="Climb the palace on a rock" effort="Hard"><p>Sample day.</p></FoldingDay>
        </div>
        <H id="photos">Photos</H>
        <PhotoGallery photos={["/img/sigiriya-main.jpg", "/img/kandy-main.jpg", "/img/ella-main.jpg", "/img/yala-main.jpg", "/img/galle-main.jpg"].map((src) => ({ src }))} />
        <H id="map">Map</H>
        <RouteMap ref={map} ids={["airport", "sigiriya", "kandy", "ella", "yala", "galle"]} ariaLabel="Route map of First Love" className="h-[360px] overflow-hidden rounded-[20px] bg-[#EEF1E6]" onStop={(i) => map.current?.focus(i)} />
        <Sheet open={sheet} onClose={() => setSheet(false)} title="A sample sheet"><p>Sheets slide up on phones and sit in the middle on computers. Escape closes them.</p></Sheet>
      </div>
    </>
  );
}
