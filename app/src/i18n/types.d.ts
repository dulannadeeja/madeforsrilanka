import type en from "../../messages/en.json";

// Type check for page text: t("Header.trips") must exist in messages/en.json.
declare module "next-intl" {
  interface AppConfig { Locale: "en"; Messages: typeof en }
}
