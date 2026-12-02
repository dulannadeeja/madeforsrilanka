"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "./TalkToUs";

/** "Ask us about this on WhatsApp": opens the Talk to us sheet. */
export function AskButton({ children, variant = "outline", large = true, className }: { children: React.ReactNode; variant?: "outline" | "ink"; large?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  return <><Button variant={variant} large={large} className={className} onClick={() => setOpen(true)}><Icon name="chat" />{children}</Button><TalkSheet open={open} onClose={() => setOpen(false)} /></>;
}

/** A plain text link that opens the Talk to us sheet ("Ask us on WhatsApp ›"). */
export function AskLink({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[44px] items-center gap-1 font-medium text-ink">{children}<Icon name="chev" size={15} /></button><TalkSheet open={open} onClose={() => setOpen(false)} /></>;
}
