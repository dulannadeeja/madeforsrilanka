/**
 * Trips whose Ayurveda treatments are an option (Dulan, 2026-12-11 and 2026-12-13): the trip shows to every guest; the treatments
 * are on with the Ayurveda tile or the trip page tick (`ayx=1`), off otherwise, and the price follows. Other treatment trips
 * (Heal & Restore, Temples, Tea & Calm) keep their treatments and stay Ayurveda-only (`tripAllowed` in match.ts).
 */
import { hasFlag, type Flagged } from "./flags";

/** Its treatments are an option: the trip's flag `treatment-optional` (A Month in the Sun; Dulan, 2026-12-15: data, not a list here). */
export const treatmentOptional = (t: Flagged) => hasFlag(t, "treatment-optional");

/** The treatment to price for this plan: an optional one only when it is ticked. */
export const treatmentFor = <T>(trip: Flagged, treatment: T | null | undefined, on: boolean): T | null =>
  !treatment || (treatmentOptional(trip) && !on) ? null : treatment;

/** Can `ayx=1` be set on this trip: the generic 3-day add-on (no own treatment), or an optional treatment. */
export const ayxAllowed = (trip: Flagged, treatment: unknown) => !treatment || treatmentOptional(trip);
