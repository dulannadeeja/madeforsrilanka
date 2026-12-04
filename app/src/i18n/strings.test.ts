import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import { findText } from "./find-text";

/**
 * Page text lives in messages/en.json, so a German copy (de.json) can come later (decisions.md 2026-12-03).
 * Every .tsx file must use useTranslations / getTranslations for its text.
 */

// The components page (/components) is a developer page for checking looks. It is not linked from the site,
// shows only sample content, and is never translated.
const DEV_ONLY = new Set(["src/app/components/Showcase.tsx", "src/app/components/page.tsx"]);

const files = execSync("git ls-files -co --exclude-standard 'src/**/*.tsx'", { encoding: "utf8" }).trim().split("\n").filter(Boolean);

describe("page text lives in messages/en.json", () => {
  for (const f of files.filter((x) => !DEV_ONLY.has(x))) {
    it(f, () => expect(findText(readFileSync(f, "utf8"), f), "Move this text to messages/en.json, or add i18n-ignore on a line that is not page text").toEqual([]));
  }
  it("finds text in tags, text attributes and sentence strings", () => {
    const hits = findText('const a = "Sending…"; const b = `See all ${n} trips`; const c = <p title="Show prices">Hi there <b>{x}</b> friend</p>; const d = "flex gap-2";');
    expect(hits.map((h) => h.text)).toEqual(["Sending…", "See all trips", "Show prices", "Hi there", "friend"]);
  });
  it("messages have no empty text", () => {
    const empty: string[] = [];
    const walk = (o: object, p: string) => Object.entries(o).forEach(([k, v]) => (typeof v === "string" ? !v.trim() && empty.push(p + k) : walk(v, p + k + ".")));
    walk(en, "");
    expect(empty).toEqual([]);
  });
});
