/** Distances. Known road legs win; otherwise straight-line distance × 1.35, at 45 km/h. */
export type LatLng = [number, number];
export type LegTable = Map<string, { km: number | null; minutes: number | null; tollUsd: number; passBy: string | null }>;

export const ROAD_FACTOR = 1.35;
export const AVG_KMH = 45;

export function straightKm(p: LatLng, q: LatLng): number {
  const R = 6371, r = Math.PI / 180;
  return 2 * R * Math.asin(Math.sqrt(Math.sin(((q[0] - p[0]) * r) / 2) ** 2 + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(((q[1] - p[1]) * r) / 2) ** 2));
}

export const legKey = (a: string, b: string) => [a, b].sort().join("|");

/** [km, minutes] between two places, or null if a place has no coordinates. */
export function leg(a: string, b: string, legs: LegTable, coords: Record<string, LatLng>): [number, number] | null {
  const known = legs.get(legKey(a, b));
  if (known?.km != null && known.minutes != null) return [known.km, known.minutes];
  const p = coords[a], q = coords[b];
  if (!p || !q) return null;
  const km = Math.round(straightKm(p, q) * ROAD_FACTOR);
  return [km, Math.round((km / AVG_KMH) * 60)];
}

export const toll = (a: string, b: string, legs: LegTable) => legs.get(legKey(a, b))?.tollUsd ?? 0;

/** Road km from a stop to the town of a visitor's own hotel (own-hotels rule). */
export function roadKm(a: string, b: string, coords: Record<string, LatLng>): number | null {
  const p = coords[a], q = coords[b];
  return p && q ? Math.round(straightKm(p, q) * ROAD_FACTOR) : null;
}
