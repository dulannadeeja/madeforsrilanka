import Image from "next/image";
import Link from "next/link";
import type { PlaceCard } from "@/lib/data/things";

/** Small place tiles: photo, name, and the area or the stop it belongs to (optional line, e.g. drive time). */
export function PlaceTiles({ list, line }: { list: PlaceCard[]; line?: (p: PlaceCard) => string }) {
  return (
    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {list.map((p) => (
        <Link key={p.id} href={`/places/${p.id}`} className="grid gap-1">
          <span className="relative block aspect-[4/3] overflow-hidden rounded-[14px] bg-tint">{p.image && <Image src={`/img/${p.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 16vw, 45vw" className="object-cover" />}</span>
          <b className="font-semibold leading-snug">{p.name}</b><small className="text-[14px] text-mute">{line ? line(p) : p.sub}</small>
        </Link>
      ))}
    </div>
  );
}
