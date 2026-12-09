/** Kotiya talks (Dulan, 2026-12-09; DESIGN.md "Lively Kotiya"): her line shows word by word, about 45 ms per character, at most 1.6 s a line. */
export const MS_PER_CHAR = 45, MAX_LINE_MS = 1600;

export function wordTiming(text: string) {
  const words = text.split(/\s+/).filter(Boolean);
  const chars = words.reduce((n, w) => n + w.length + 1, 0);
  const scale = chars * MS_PER_CHAR > MAX_LINE_MS ? MAX_LINE_MS / (chars * MS_PER_CHAR) : 1;
  let at = 0;
  const delays = words.map((w) => { const d = Math.round(at * MS_PER_CHAR * scale); at += w.length + 1; return d; });
  return { words, delays, total: Math.round(Math.min(chars * MS_PER_CHAR, MAX_LINE_MS)) };
}
