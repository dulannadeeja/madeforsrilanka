"use client";
import { setStops, type StopData } from "@/lib/trips/stops";

/**
 * Loads the stops, day words and day swaps from the database into this browser (Dulan, 2026-12-15: stops in the database). It is the first
 * thing in the root layout, so it runs before any part of the page plans a trip; the trip code throws if it runs first (lib/trips/stops.ts).
 */
export function StopsInit({ data }: { data: StopData }) {
  setStops(data);
  return null;
}
