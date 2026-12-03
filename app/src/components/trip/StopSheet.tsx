"use client";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";
import { AddButton } from "./DayList";

/** "See details" for one stop of a day: photo, what it is, Don't miss, how long and how hard, ticket or add. */
export function StopSheet({ stop, onClose }: { stop: string | null; onClose: () => void }) {
  const T = useTrip(), { t, rows } = T, ts = useTranslations("Trip.Stop");
  const [kind, id] = stop ? stop.split(":") : ["", ""];
  const X = kind === "x" ? t.experiences[id] : null, P = X ? (X.placeId ? t.places[X.placeId] : null) : t.places[id];
  const name = X ? X.name : P?.name ?? "";
  const inc = !!X && rows.some((r) => r.included.includes(id));
  const img = P?.image ?? X?.image ?? "hero_coast";
  const parent = P?.parentId ? t.places[P.parentId] : null;
  const facts: [string, string | null | undefined][] = [[ts("howLong"), X ? (P?.parentId ? P.howLong : X.timeText) : P?.howLong], [ts("howHard"), P ? P.howHard : X?.effort], [ts("bestTime"), P?.bestTimeOfDay]];
  const more = P?.isPage ? `/places/${P.id}` : X ? `/things-to-do/${X.id}` : null;
  return (
    <Sheet open={!!stop && !!name} onClose={onClose} title={name}>
      <div className="relative -mx-5 mb-4 aspect-[16/9] bg-tint"><Image src={`/img/${img}.jpg`} alt="" fill sizes="560px" className="object-cover" /><span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{ts("samplePhoto")}</span></div>
      <p className="flex items-center gap-1 text-small text-mute"><Icon name="pin" size={16} />{X ? X.placeLabel : `${parent ? parent.name + " · " : ""}${P?.area ?? parent?.area ?? ""}`}</p>
      {P?.what && <p className="mt-2">{P.what}</p>}
      {X?.tip && <p className="mt-3 rounded-[16px] bg-tint p-3"><b className="block">{ts("dontMiss")}</b>{X.tip}</p>}
      <dl className="mt-3 grid gap-1">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
      {X && (inc ? <p className="mt-3 flex items-center gap-1 font-medium"><Icon name="tick" /> {ts("ticketInc")}</p> : <><p className="mt-3">{ts("addIt")}</p><AddButton id={id} /></>)}
      {more && <p className="mt-3"><Link href={more} className="inline-flex min-h-[44px] items-center gap-1 font-medium underline">{P?.isPage ? ts("moreAbout", { name: P.name }) : X ? ts("moreThis") : ts("moreAbout", { name: placeName(t, id) })} <Icon name="chev" size={16} /></Link></p>}
    </Sheet>
  );
}
