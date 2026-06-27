import { defineRouting } from "next-intl/routing";

/**
 * Central i18n routing config. Add a locale here and drop a matching
 * `messages/<locale>.json` catalog to enable a new language everywhere.
 */
export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  // Always prefix the locale so URLs are unambiguous (`/en`, `/es`).
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
