import { Icon } from "./Icon";

/** One day of a trip that opens and closes (Tripadvisor style). Uses <details>, so it works without JavaScript and prints open. */
export function FoldingDay({ number, label, subtitle, effort, open, children }: { number?: number; label: string; subtitle?: string; effort?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[30px_1fr_auto_20px] items-center gap-2.5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="grid justify-items-center">{number ? <span className="grid size-7 place-items-center rounded-full bg-ink text-[13px] font-semibold text-white tabular-nums">{number}</span> : <span className="size-2.5 rounded-full bg-ink" />}</span>
        <span className="grid min-w-0 gap-0.5"><b className="text-[17px] font-semibold">{label}</b>{subtitle && <small className="text-small text-mute">{subtitle}</small>}</span>
        {effort ? <span className="rounded-full bg-tint px-2.5 py-1 text-small">{effort}</span> : <span />}
        <Icon name="down" className="transition group-open:rotate-180" />
      </summary>
      <div className="grid gap-2.5 pb-5 pl-10">{children}</div>
    </details>
  );
}
