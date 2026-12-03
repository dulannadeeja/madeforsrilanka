import { getRequestConfig } from "next-intl/server";
import en from "../../messages/en.json";

/**
 * Page text lives in messages/<language>.json, never typed into pages (decisions.md 2026-12-03).
 * English only for now: no language in the address yet. German comes later as messages/de.json.
 */
export const LOCALE = "en";

export default getRequestConfig(async () => ({ locale: LOCALE, messages: en, timeZone: "Asia/Colombo" }));
