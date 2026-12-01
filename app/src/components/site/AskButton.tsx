"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "./TalkToUs";

/** "Ask us about this on WhatsApp": opens the Talk to us sheet. */
export function AskButton({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><Button variant="outline" large onClick={() => setOpen(true)}><Icon name="chat" />{children}</Button><TalkSheet open={open} onClose={() => setOpen(false)} /></>;
}
