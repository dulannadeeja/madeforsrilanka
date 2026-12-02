"use client";
import { Children, useState } from "react";

/** Shows the first 5 trips, then "See all N trips". */
export function SeeAllTrips({ count, children }: { count: number; children: React.ReactNode }) {
  const [all, setAll] = useState(false), items = Children.toArray(children);
  return (
    <>
      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">{all ? items : items.slice(0, 5)}</div>
      {!all && count > 5 && <button type="button" onClick={() => setAll(true)} className="mt-3 min-h-[46px] rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">See all {count} trips</button>}
    </>
  );
}
