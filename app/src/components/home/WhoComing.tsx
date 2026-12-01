"use client";
import Image from "next/image";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatMoney } from "@/lib/pricing/currency";

type Who = { key: string; title: string; sub: string; say: string; cta: string; trip: string; moments: { title: string; place: string }[] };
/** "Who's coming?" Five groups; each shows three moments and Kotiya's pick. */
export function WhoComing({ who, picks }: { who: Who[]; picks: Record<string, { name: string; nights: number; totalFor2: number }> }) {
  const [k, setK] = useState(who[0].key);
  const w = who.find((x) => x.key === k)!, p = picks[w.trip];
  return (
    <div>
      <div role="tablist" aria-label="Who's coming" className="flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
        {who.map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === k} aria-controls="wpanel" onClick={() => setK(x.key)}
            className={`grid min-h-[64px] shrink-0 content-center rounded-[20px] px-4 text-left ${x.key === k ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
            <b className="font-semibold">{x.title}</b><small className="text-small opacity-80">{x.sub}</small>
          </button>
        ))}
      </div>
      <div id="wpanel" role="tabpanel" className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 rounded-[28px] bg-card p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-3">
          <p className="flex items-center gap-3 text-lead"><Image src="/img/kotiya-head.svg" alt="" width={44} height={44} />{w.say}</p>
          <ul className="grid gap-2">{w.moments.map((m) => <li key={m.title} className="grid rounded-2xl bg-page px-4 py-3"><b className="font-semibold">{m.title}</b><small className="flex items-center gap-1 text-small text-mute"><Icon name="pin" size={14} />{m.place}</small></li>)}</ul>
        </div>
        {p && <div className="grid content-start gap-2 rounded-[20px] bg-page p-4">
          <span className="text-small font-semibold uppercase tracking-wide text-mute">Kotiya&apos;s pick</span>
          <b className="text-[22px] font-medium">{p.name} · {p.nights} nights</b>
          <span className="tabular-nums">from {formatMoney(p.totalFor2)} for 2 · sample</span>
          <div className="mt-2 grid gap-2 sm:flex sm:flex-wrap">
            <ButtonLink href={`/plan?who=${w.key}`} chevron>{w.cta} with Kotiya</ButtonLink>
            <ButtonLink href={`/trips/${w.trip}`} variant="outline">See {p.name}</ButtonLink>
          </div>
        </div>}
      </div>
    </div>
  );
}
