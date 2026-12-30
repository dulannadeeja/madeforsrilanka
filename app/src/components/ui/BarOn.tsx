"use client";
import { useEffect } from "react";

/** A page with a phone price bar: lifts the "Talk to us" pill above it (TalkToUs reads `body[data-bar]`). */
export function BarOn() {
  useEffect(() => { document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, []);
  return null;
}
