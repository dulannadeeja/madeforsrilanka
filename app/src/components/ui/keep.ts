import { startTransition } from "react";
/** Send a form without React clearing it, so a guest who gets an error keeps what they typed. */
export const keep = (act: (f: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); };
