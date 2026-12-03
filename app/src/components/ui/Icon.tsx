/** Line icons from the mockup (24 px grid, 2 px stroke). Decorative unless a label is given. */
const P: Record<string, string> = {
  chev: "M9 6l6 6-6 6",
  bag: "M6 8h12l-1 12H7zM9 8V6a3 3 0 016 0v2",
  back: "M15 6l-6 6 6 6",
  down: "M6 9l6 6 6-6",
  tick: "M5 12.5l4.5 4.5L19 7.5",
  pin: "M12 21s-7-6.3-7-11.5A7 7 0 0119 9.5C19 14.7 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  car: "M5 16h14M6.5 16l1.4-5.2A2 2 0 019.8 9.3h4.4a2 2 0 011.9 1.5L17.5 16M4 16v2.5h2V16M18 16v2.5h2V16M7.5 13h0M16.5 13h0",
  chat: "M21 12a8.5 8.5 0 01-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1121 12z",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 8h16M4 16h16",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
  undo: "M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-3",
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 18, label, className }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={P[name]} />
    </svg>
  );
}
