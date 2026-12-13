/**
 * Trips whose Ayurveda treatments are an option (Dulan, 2026-12-11 and 2026-12-13): the trip shows to every guest; the treatments
 * are on with the Ayurveda tile or the trip page tick (`ayx=1`), off otherwise, and the price follows. Other treatment trips
 * (Heal & Restore, Temples, Tea & Calm) keep their treatments and stay Ayurveda-only (`tripAllowed` in match.ts).
 */
export const OPTIONAL_TREATMENT: readonly string[] = ["winter-sun"];

export const treatmentOptional = (slug: string) => OPTIONAL_TREATMENT.includes(slug);

/** The treatment to price for this plan: an optional one only when it is ticked. */
export const treatmentFor = <T>(slug: string, treatment: T | null | undefined, on: boolean): T | null =>
  !treatment || (treatmentOptional(slug) && !on) ? null : treatment;

/** Can `ayx=1` be set on this trip: the generic 3-day add-on (no own treatment), or an optional treatment. */
export const ayxAllowed = (slug: string, treatment: unknown) => !treatment || treatmentOptional(slug);
