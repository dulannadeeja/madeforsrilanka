/** "I'll book my own hotels": a hotel further than the free distance from the stop adds the drive there and back. */
import { roadKm, type LatLng } from "./geo";
import { get, type PriceSettings } from "./settings";

export type OwnHotelCheck = { km: number | null; withinFree: boolean; extraKm: number; extraUsd: number };

export function checkOwnHotel(stop: string, town: string, coords: Record<string, LatLng>, s: PriceSettings): OwnHotelCheck {
  const km = roadKm(stop, town, coords);
  if (km === null) return { km, withinFree: false, extraKm: 0, extraUsd: 0 }; // unknown town: the crew checks it
  if (km <= get(s, "own_hotels.free_km")) return { km, withinFree: true, extraKm: 0, extraUsd: 0 };
  const extraKm = km * 2;
  return { km, withinFree: false, extraKm, extraUsd: Math.round(extraKm * get(s, "own_hotels.extra_per_km")) };
}
