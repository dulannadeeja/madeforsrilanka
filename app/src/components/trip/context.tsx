"use client";
import { createContext, useContext } from "react";
import type { TripDetail } from "@/lib/data/trip";
import type { usePlan } from "./usePlan";

export type TripCtx = ReturnType<typeof usePlan> & { t: TripDetail; openStop: (key: string) => void; openMap: (day?: number) => void };
export const Ctx = createContext<TripCtx | null>(null);
export const useTrip = () => { const c = useContext(Ctx); if (!c) throw new Error("useTrip outside TripView"); return c; };
export const placeName = (t: TripDetail, id: string) => t.places[id]?.name ?? id;
