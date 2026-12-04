import type { SayError } from "@/i18n/say";

/** Check the "Call me back" form. Kept apart from the action so it can be tested. */
export function checkCallback(f: FormData, say: SayError): { name: string; phone: string; bestTime: string | null } | { error: string; field: string } {
  // one line each: no line breaks or other control characters (the name goes into an email subject)
  const v = (k: string, max: number) => String(f.get(k) ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
  const name = v("name", 120), phone = v("phone", 40), bestTime = v("time", 120) || null;
  if (name.length < 2) return { error: say("name"), field: "name" };
  if (phone.replace(/\D/g, "").length < 7 || !/^\+?[\d\s()-]+$/.test(phone)) return { error: say("phone"), field: "phone" };
  return { name, phone, bestTime };
}
