"use client";
import { useEffect, useRef } from "react";

/** Sends the guest on to PayHere's card page at once; the button stays for slow phones or blocked scripts. */
export function AutoSubmit({ action, fields, label }: { action: string; fields: Record<string, string>; label: string }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { const t = setTimeout(() => ref.current?.submit(), 600); return () => clearTimeout(t); }, []);
  return (
    <form ref={ref} method="post" action={action} className="grid">
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button type="submit" className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-lime px-6 text-[17px] font-medium">{label}</button>
    </form>
  );
}
