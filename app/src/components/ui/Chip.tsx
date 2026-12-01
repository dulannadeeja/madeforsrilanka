"use client";
import { cx } from "./cx";

/** Toggle chips (aria-pressed). A group scrolls sideways on phones. */
export function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className={cx("min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-[15px] font-medium transition",
        pressed ? "bg-ink text-white" : "bg-card text-ink shadow-[inset_0_0_0_1px_var(--color-sand)] hover:bg-tint")}>
      {children}
    </button>
  );
}

export function ChipGroup<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
      {options.map((o) => <Chip key={o.value} pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Chip>)}
    </div>
  );
}
