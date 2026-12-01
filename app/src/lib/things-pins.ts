import { formatMoney } from "@/lib/pricing";
import type { Thing } from "@/lib/data/things";
import type { Pin } from "@/components/ui/PinMap";

/** One price pin per thing to do that has a map position. */
export const pinsOf = (L: Thing[]): Pin[] => L.filter((x) => x.lat != null && x.lng != null)
  .map((x) => ({ id: x.id, lat: x.lat!, lng: x.lng!, label: formatMoney(x.fromPriceUsd), name: x.name, href: `/things-to-do/${x.id}` }));
