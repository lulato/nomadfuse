import type { Locale } from "@/i18n/routing";

/**
 * Single source of truth for currencies. To support a new currency, add one
 * entry here (and make sure the API returns a rate for it). Everything else —
 * the converter, the "add currency" menu, formatting — reads from this map.
 */
export interface CurrencyMeta {
  code: string;
  name: { en: string; es: string };
  flag: string;
  /** Preferred display symbol (Intl is used for grouping/decimals). */
  symbol: string;
}

export const CURRENCIES: Record<string, CurrencyMeta> = {
  USD: { code: "USD", name: { en: "US Dollar", es: "Dólar estadounidense" }, flag: "🇺🇸", symbol: "$" },
  EUR: { code: "EUR", name: { en: "Euro", es: "Euro" }, flag: "🇪🇺", symbol: "€" },
  GBP: { code: "GBP", name: { en: "British Pound", es: "Libra esterlina" }, flag: "🇬🇧", symbol: "£" },
  COP: { code: "COP", name: { en: "Colombian Peso", es: "Peso colombiano" }, flag: "🇨🇴", symbol: "$" },
  ARS: { code: "ARS", name: { en: "Argentine Peso", es: "Peso argentino" }, flag: "🇦🇷", symbol: "$" },
  BRL: { code: "BRL", name: { en: "Brazilian Real", es: "Real brasileño" }, flag: "🇧🇷", symbol: "R$" },
  PEN: { code: "PEN", name: { en: "Peruvian Sol", es: "Sol peruano" }, flag: "🇵🇪", symbol: "S/" },
  DOP: { code: "DOP", name: { en: "Dominican Peso", es: "Peso dominicano" }, flag: "🇩🇴", symbol: "RD$" },
  BOB: { code: "BOB", name: { en: "Bolivian Boliviano", es: "Boliviano" }, flag: "🇧🇴", symbol: "Bs" },
  PYG: { code: "PYG", name: { en: "Paraguayan Guaraní", es: "Guaraní paraguayo" }, flag: "🇵🇾", symbol: "₲" },
  VES: { code: "VES", name: { en: "Venezuelan Bolívar", es: "Bolívar venezolano" }, flag: "🇻🇪", symbol: "Bs.S" },
  CUP: { code: "CUP", name: { en: "Cuban Peso", es: "Peso cubano" }, flag: "🇨🇺", symbol: "$" },
};

export function getCurrency(code: string): CurrencyMeta {
  return (
    CURRENCIES[code] ?? {
      code,
      name: { en: code, es: code },
      flag: "🏳️",
      symbol: code,
    }
  );
}

export function currencyName(code: string, locale: Locale): string {
  return getCurrency(code).name[locale] ?? getCurrency(code).name.en;
}
